import CallsInfo from "./functionCallsInfo";

export function parseMetadata(metadata: string | null): React.JSX.Element{

    const charaMap = new Map<string, string>();
    charaMap.set("アナ", "Ana-chan")
    charaMap.set("さたけ", "Satake")
    charaMap.set("ジョン", "John")
    charaMap.set("フルシアンテ", "Frusciante")
    charaMap.set("主人公", "Protagonist")
    charaMap.set("伸恵", "Nobue")
    charaMap.set("千佳", "Chika-chan")
    charaMap.set("美羽", "Miu-chan")
    charaMap.set("茉莉", "Matsuri-chan")
    charaMap.set("笹塚", "Sasazuka")
    
    const feelingMap = new Map<string, string>();
    feelingMap.set("呆れる", "Amazed");
    feelingMap.set("困る", "Worried");
    feelingMap.set("固有", "Unique");
    feelingMap.set("固有２", "Unique 2");
    feelingMap.set("悲しい", "Sad");
    feelingMap.set("普通", "Normal");
    feelingMap.set("真剣", "Serious");
    feelingMap.set("笑顔小", "Small smile");
    feelingMap.set("笑顔小", "Smile");
    feelingMap.set("笑顔大", "Big smile");
    feelingMap.set("驚き", "Surprised");
    
    

    if (!metadata) return <div></div>;
    const firstSep = 5;
    const secondSep = metadata.indexOf(':', firstSep + 1);

    const chara = metadata.slice(firstSep + 1, secondSep);
    const feeling = metadata.slice(secondSep + 1, -1);

   return (<div className='metadata-container'>
        <p><b>Character</b>: {charaMap.get(chara) || chara}</p>
        <p><b>Feeling</b>: {feelingMap.get(feeling) || feeling}</p>
    </div>)
}

export function CheckLines(text: string, lineSize: number): number {
  const lines = text.split('\n');
  for(let i = 0; i < lines.length; i++){
    const clean = lines[i].replace(/0x./g, ""); // Flags do not count for length
    if (clean.length > lineSize) // We detect wich line violates the condition
      return i
  }
  return -1;
}

export function LineCompliesSize(text: string, type: string) {
  const lineSize = CallsInfo[type]?.lineSize;
  return CheckLines(text, lineSize) == -1; 
}

export function ComplyLineSize(text: string, lineSize: number): string  {
    let modLine = CheckLines(text, lineSize);
    while(modLine !== -1) { 
      const lines = text.split('\n');
      const toMod = lines[modLine];
      lines[modLine] = toMod.slice(0, lineSize) + '\n' + toMod.slice(lineSize);
      text = lines.join("\n");
      modLine = CheckLines(text, lineSize);
    }
    return text;
}
