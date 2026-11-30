// Tela de boot (components/BootScreen). Fica fora do componente porque o
// layout, que é Server Component, não consegue ler constantes de um arquivo
// "use client".

// Chave na sessionStorage: a tela de boot aparece uma vez por sessão.
export const BOOT_STORAGE_KEY = "portfolio-boot";

// Roda no <head>, antes da primeira pintura: se o boot já foi visto nesta
// sessão (ou o sistema pede menos movimento), marca o <html> e o CSS esconde a
// tela antes que ela pisque por cima do site.
export const BOOT_INLINE_SCRIPT = `(function(){try{if(sessionStorage.getItem("${BOOT_STORAGE_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-boot","done")}catch(e){}})()`;
