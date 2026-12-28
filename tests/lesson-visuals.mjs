// Some lessons mount the second illustration only when that view is selected.
export const systems = {
  engine:"engine4", catlim:"vg", ignition:"magcheck", fuellim:"fueltab", "fuellim:2":"fuellim",
  fuel:"fuel3d", induct:"carbice", elec:"elecsys", oilcool:"enginegauges", mixture:"mixture",
  prop:"prop", secctl:"flaptypes", icing:"icing", "icing:2":"icing3d", "icing:3":"frost", oxygen:"hypoxia", koel:"koel",
  press:"pressurization", heat:"cabinheat", "heat:2":"heat3d", ap:"ap3d", airframe:"gear3d", starting:"starter",
  pitot:"pitotstatic", "gyro:2":"standby",
};
export async function selectVisual(page,base,sec,type){
  const path=sec.split(":")[0];
  await page.goto("about:blank");
  await page.goto(new URL(base).origin+"/lesson/"+(path.includes("/")?path:"gl2/"+path));
  // A previous route in the same suite can have saved the other view.
  if(sec==="gl2/gyro:instpanel")
    await page.locator(".switch-lesson-view button").first().click({timeout:5000});
  if(sec.endsWith(":3"))
    await page.locator(".switch-lesson-view button").nth(2).click({timeout:5000});
  else if(sec.endsWith(":2")||["airworthy","combustion"].includes(type)||path==="gl1/walk"&&type==="plane3d")
    await page.locator(".switch-lesson-view button").nth(1).click({timeout:5000});
  await page.locator(`[data-viz="${type}"] figure.viz`).first().waitFor({timeout:6500});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(530);
}
