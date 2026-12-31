const editions=[
 [
  "covers/01C.webp",
  192,
  256,
  "Kobo",
  "https://www.kobo.com/us/en/ebook/olI5hgO_sTSvEEG2fnRhnA"
 ],
 [
  "covers/02B.webp",
  156,
  241,
  "The English Bookshop",
  "https://theenglishbookshop.com/products/les-miserables"
 ],
 [
  "covers/03A.webp",
  166,
  256,
  "Readers World",
  "https://readersworlduae.com/products/meditations-by-marcus-aurelius"
 ],
 [
  "covers/04C.webp",
  161,
  256,
  "Walmart",
  "https://www.walmart.com/ip/886818058"
 ],
 [
  "covers/05C.webp",
  152,
  226,
  "Hachette NZ",
  "https://www.hachette.co.nz/jane-austen/pride-and-prejudice"
 ],
 [
  "covers/06A.webp",
  160,
  215,
  "Apple Books",
  "https://books.apple.com/us/book/%E4%B8%87%E5%8D%B7%E6%A5%BC%E5%9B%BD%E5%AD%A6%E7%BB%8F%E5%85%B8-%E7%8F%8D%E8%97%8F%E7%89%88-%E8%AE%BA%E8%AF%AD/id6740868553"
 ],
 [
  "covers/07A.webp",
  160,
  215,
  "Apple Books",
  "https://books.apple.com/us/book/%E4%B8%87%E5%8D%B7%E6%A5%BC%E5%9B%BD%E5%AD%A6%E7%BB%8F%E5%85%B8-%E7%8F%8D%E8%97%8F%E7%89%88-%E5%AD%9F%E5%AD%90/id6740868628"
 ],
 [
  "covers/08A.webp",
  165,
  256,
  "诚品",
  "https://www.eslite.com/product/1001142592756546"
 ],
 [
  "covers/09A.webp",
  175,
  219,
  "国学梦",
  "https://www.guoxuemeng.com/gushuji/464788.html"
 ],
 [
  "covers/10B.webp",
  150,
  215,
  "新加坡国家图书馆",
  "https://nlb.overdrive.com/media/5431467"
 ]
]
export const label=['The Republic','Les Misérables','Meditations','Walden','Pride and Prejudice','《论语》','《孟子》','《大学》','《中庸》','《诗经》']
export const file=i=>editions[i][0]
export const ratio=i=>editions[i][1]/editions[i][2]
export const frame=()=>[0,0,1,1]
export function source(i){
 const [,,,ref,url]=editions[i], en=document.documentElement.lang.startsWith('en')
 const note=i===0?(en?'The cover is from a Chinese edition. The text is Benjamin Jowett’s English translation.':'封面取自中译本，正文为 Benjamin Jowett 英译本。'):i===7?(en?'The cover shows a combined edition. This entry contains The Great Learning only.':'封面为《大學．中庸》合订本，此处仅收《大学》。'):(en?'Cover and text may come from different editions.':'封面与正文可能取自不同版本。')
 return '<p class="note">'+note+'</p><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+(en?'Cover source · ':'封面来源 · ')+ref+' ↗</a>'
}
export function jacket(i,alt=''){
 return '<span class="jacket" style="aspect-ratio:'+ratio(i)+'"><img src="'+file(i)+'" alt="'+alt+'" decoding="async"></span>'
}
