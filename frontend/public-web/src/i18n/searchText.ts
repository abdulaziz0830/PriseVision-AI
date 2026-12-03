export const searchText = (s:string) => s.toLocaleLowerCase().replace(/o[‘’'ʻ]/g,'ö').replace(/g[‘’'ʻ]/g,'ğ').replace(/sh/g,'ş').replace(/ch/g,'ç').trim();
