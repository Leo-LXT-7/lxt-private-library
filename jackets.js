const bodies=[
  "https://github.com/GITenberg/The-Republic_1497",
  "https://github.com/GITenberg/Les-Mis-rables_135",
  "https://github.com/GITenberg/Meditations_2680",
  "https://github.com/GITenberg/Walden-and-On-The-Duty-Of-Civil-Disobedience_205",
  "https://github.com/GITenberg/Pride-and-Prejudice_1342",
  "https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/sishu/lunyu.json",
  "https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/sishu/mengzi.json",
  "https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/sishu/daxue.json",
  "https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/sishu/zhongyong.json",
  "https://github.com/gujilab/chinese-classical-corpus/blob/HEAD/output/wujing/shijing.json"
]
export const label=['The Republic','Les Misérables','Meditations','Walden','Pride and Prejudice','《论语》','《孟子》','《大学》','《中庸》','《诗经》']
export const source=i=>'<p class="note">封面按本书房统一版式重绘，不是原版影印。正文取自公版语料，与通行版本可能有出入。</p><a target="_blank" rel="noopener" href="'+bodies[i]+'">查看正文来源 ↗</a>'
export const file=i=>'covers/'+i+'.webp'
export function jacket(i,alt=''){
  return '<span class="jacket j'+i+'"><img src="'+file(i)+'" alt="'+alt+'" decoding="async" onerror="this.parentNode.classList.add(\'noimg\')"></span>'
}
export const frame=()=>[0,0,1,1]
