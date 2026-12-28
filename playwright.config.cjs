const {defineConfig}=require('@playwright/test');

module.exports=defineConfig({
  testDir:'./tests',
  testMatch:'*.spec.cjs',
  use:{baseURL:'http://127.0.0.1:8768',headless:true},
  webServer:{command:'python -m http.server 8768',url:'http://127.0.0.1:8768',reuseExistingServer:true},
  projects:[
    {name:'chromium',use:{browserName:'chromium'}},
  ],
});
