const links=[
  "https://github.com/standardebooks/plato_dialogues_benjamin-jowett/blob/HEAD/src/epub/images/cover.svg",
  "https://github.com/standardebooks/victor-hugo_les-miserables_isabel-f-hapgood/blob/HEAD/src/epub/images/cover.svg",
  "https://github.com/standardebooks/marcus-aurelius_meditations_george-long/blob/HEAD/src/epub/images/cover.svg",
  "https://github.com/standardebooks/henry-david-thoreau_walden/blob/HEAD/src/epub/images/cover.svg",
  "https://github.com/standardebooks/jane-austen_pride-and-prejudice/blob/HEAD/src/epub/images/cover.svg",
  "https://commons.wikimedia.org/wiki/File%3ANCL-01276-0008_%E8%AB%96%E8%AA%9E.pdf",
  "https://commons.wikimedia.org/wiki/File%3ACADAL07001824_%E5%AD%9F%E5%AD%90.djvu",
  "https://commons.wikimedia.org/wiki/File%3ANLC416-07jh011074-17251_%E5%A4%A7%E5%AD%B8%E4%B8%AD%E5%BA%B8.pdf",
  "https://commons.wikimedia.org/wiki/File%3ANCL-00790-0002_%E4%B8%AD%E5%BA%B8%E7%AB%A0%E5%8F%A5.pdf",
  "https://commons.wikimedia.org/wiki/File%3ANLC511-09002977-67219_%E8%A9%A9%E7%B6%93.pdf"
]
export const label=['《对话集》合订本 · 含《理想国》','Les Misérables','Meditations','Walden','Pride and Prejudice','《論語》卷一至五','《孟子》','《大學中庸》合订本书名页','《中庸章句》锦面线装本','《詩經》']
export const source=i=>'<p class="note">封面选自 '+(i<5?'Standard Ebooks':'维基共享资源馆藏扫描')+' · '+label[i]+'。封面与正文分别取材，版本可能不同。</p><a target="_blank" rel="noopener" href="'+links[i]+'">查看封面原件 ↗</a>'
export const file=i=>'covers/'+i+(i<5?'.svg':[6,9].includes(i)?'.jpeg':'.png')
export function jacket(i,alt=''){
 return '<span class="jacket j'+i+'"><img src="'+file(i)+'" alt="'+alt+'" decoding="async"></span>'
}
export const frame=i=>i===5?[.034,.03,.642,.935]:i===8?[.036,.04,.66,.925]:[0,0,1,1]
