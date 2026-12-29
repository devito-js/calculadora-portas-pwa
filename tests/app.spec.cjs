const {test,expect}=require('@playwright/test');

test('calcula portas e navega para gavetas',async({page})=>{
  await page.goto('/');
  await expect(page.locator('#doorW')).toHaveText('447 mm');
  await expect(page.locator('#doorH')).toHaveText('641 mm');
  await page.getByRole('button',{name:'Gavetas'}).click();
  await expect(page.locator('#drawers')).toBeVisible();
  await expect(page.locator('#drawerOuterW')).toHaveText('475 mm');
  await expect(page.locator('#drawerFrontW')).toHaveText('496 mm');
});

test('valida combinação impossível',async({page})=>{
  await page.goto('/');
  await page.locator('#doorQty').fill('20');
  await page.locator('#width').fill('100');
  await page.getByText('Folgas e sobreposições',{exact:true}).click();
  await page.locator('#side').fill('40');
  await expect(page.locator('#doorErrors')).not.toBeEmpty();
});

test('layout móvel e abas estão acessíveis',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.getByRole('navigation',{name:'Calculadoras'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Portas',exact:true})).toHaveAttribute('aria-selected','true');
  await page.getByRole('button',{name:'Gavetas'}).click();
  await expect(page.getByRole('button',{name:'Gavetas'})).toHaveAttribute('aria-selected','true');
});

test('abre a ferramenta de esquemas',async({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:'Esquemas'}).click();
  await expect(page.locator('#schematics')).toBeVisible();
  await expect(page.locator('#schematicCanvas')).toBeVisible();
  await expect(page.getByRole('button',{name:'Caneta'})).toBeVisible();
});

test('abre portas de correr e calcula folhas',async({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:'Portas de correr'}).click();
  await expect(page.locator('#slidingDoors')).toBeVisible();
  await expect(page.locator('#slidingPanelW')).toHaveText('1.205 mm');
  await expect(page.locator('#slidingTrackLength')).toHaveText('2.480 mm');
});
