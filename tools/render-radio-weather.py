"""Render from repo root using the Kokoro setup from render-radio-phrases.py."""
from pathlib import Path
import json, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro

model=Path(sys.argv[1])
synth=Kokoro(str(model/'model.onnx'),str(model/'voices.bin'))
source=Path('radio/data/weather-voice.js').read_text()
parts=json.loads(source[source.index('{'):source.rindex('}')+1])

def station(x,rate):
    # Follow the spectral envelope of the speech with a fixed-pitch pulse
    # train. Retain some dry speech and the high-frequency consonants.
    n=512
    hop=n//4
    window=np.hanning(n)
    seconds=np.arange(len(x))/rate
    pulse=np.sum([np.sin(2*np.pi*178*i*seconds) for i in range(1,40)],axis=0)
    env=np.hanning(13)
    env/=env.sum()
    wet=np.zeros_like(x)
    for j in range(0,len(x)-n,hop):
        s=slice(j,j+n)
        speech=np.fft.rfft(x[s]*window)
        carrier=np.fft.rfft(pulse[s]*window)
        mag=np.sqrt(np.convolve(abs(speech)**2,env,'same'))
        norm=np.sqrt(np.convolve(abs(carrier)**2,env,'same'))
        wet[s]+=window*np.fft.irfft(mag*carrier/np.maximum(norm,1))/1.5
    return .55*x+.45*wet

for phrase,key in parts.items():
    line=phrase.replace('one zero sky','one zero, sky')
    final=key in ('wx-left','wx-field','wx-viz')
    x,sr=synth.create(line+('.' if final else ','),voice='af_sarah',speed=1.04,lang='en-us')
    idx=np.flatnonzero(abs(x)>.005)
    x=x[max(0,idx[0]-650):idx[-1]+950]
    if key[-1].isdigit() or key=='wx-at':
        # Even spacing for the digit groups.
        n=round(sr*(.30 if key=='wx-at' else .43))
        if len(x)>n:
            data=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-i','pipe:0',
                '-af',f'atempo={min(1.55,len(x)/n)}','-f','f32le','pipe:1'],input=x.astype('f').tobytes(),
                stdout=subprocess.PIPE,check=True).stdout
            x=np.frombuffer(data,dtype='f')
    x=station(x,sr)
    x*=min(.105/np.sqrt(np.mean(x*x)),.93/np.max(abs(x)))
    if final or key in ('wx-wind','wx-temp','wx-dew','wx-altimeter','wx-runways','wx-advise','wx-viz'):
        x=np.pad(x,(int(.17*sr),int(.12*sr) if final else 0))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-i','pipe:0',
        '-af','highpass=f=125,lowpass=f=6800','-b:a','56k','radio/audio/'+key+'.mp3'],input=x.astype('f').tobytes(),check=True)
    print(key,round(len(x)/sr,2),flush=True)
