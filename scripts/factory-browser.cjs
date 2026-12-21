// Disposable QA only. Never substitute Chromium for a missing requested engine.
module.exports=async function launchFactoryBrowser(){
 const engine=process.env.FACTORY_BROWSER??'chromium';
 if(!['chromium','webkit'].includes(engine))throw Error('Expected FACTORY_BROWSER=chromium or webkit');
 const {chromium,webkit}=require('playwright');
 const browser=engine==='webkit'?await webkit.launch():
  await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
 console.log('Factory browser ·',engine,browser.version());
 return browser;
};
