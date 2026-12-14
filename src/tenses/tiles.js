window.sentenceTiles = (form, before, check, {parts,traps}, order, punctuation) => {
  function add(parent,tag,cls,label="") {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = label;
    if (tag==="button") node.type = "button";
    parent?.append(node);
    return node;
  }
  const board = add(null,"section","tile-board");
  form.insertBefore(board,before);
  const header = add(board,"div","tile-header");
  add(header,"strong","","Your sentence");
  const clear = add(header,"button","tile-clear","Clear");
  const line = add(board,"div","tile-line");
  line.setAttribute("aria-live","polite");
  const bank = add(board,"div","tile-bank");
  bank.setAttribute("aria-label","Word bank");
  const answer = add(board,"input","");
  answer.type = "hidden";
  answer.name = "answer";
  const labels = [...parts,...traps].map(s=>s==="I" || /^(Eva|Liam)\b/.test(s) ? s : s[0].toLowerCase()+s.slice(1));
  const indices = order(labels.map((_,i)=>i));
  let chosen = [];
  function tile(parent,id,inLine) {
    const label = labels[id];
    const b = add(parent,"button","word-tile",inLine && !parent.children.length
      ? label[0].toUpperCase()+label.slice(1) : label);
    b.dataset.id = id;
    b.setAttribute("aria-label",(inLine?"Remove ":"Add ")+b.textContent);
    return b;
  }
  const buttons = indices.map(id=>tile(bank,id,false));
  function paint() {
    line.replaceChildren();
    for (const id of chosen) tile(line,id,true);
    answer.value = chosen.length ? [...line.children].map(b=>b.textContent).join(" ")+punctuation : "";
    if (chosen.length) add(line,"span","tile-stop",punctuation);
    else add(line,"span","tile-empty","Choose a tile to start");
    buttons.forEach((b,i)=>b.disabled=chosen.includes(indices[i]));
    clear.disabled = check.disabled = !chosen.length;
  }
  function update(ids) {
    chosen = ids;
    paint();
    answer.dispatchEvent(new Event("input",{bubbles:true}));
  }
  clear.onclick = ()=>update([]);
  let drag, ignoreClick=false;
  board.onclick = e=>{
    const b = e.target.closest(".word-tile");
    if (!b || b.disabled || (ignoreClick && e.detail)) return;
    const id = Number(b.dataset.id);
    update(chosen.includes(id) ? chosen.filter(n=>n!==id) : [...chosen,id]);
  };
  // Capture the pointer on the original tile, keeping layout stable during a drag.
  board.onpointerdown = e=>{
    const b = e.target.closest(".word-tile");
    if (!b || b.disabled || !e.isPrimary || e.button!==0) return;
    ignoreClick=false;
    b.setPointerCapture(e.pointerId);
    drag={id:Number(b.dataset.id),pointer:e.pointerId,x:e.clientX,y:e.clientY,b};
  };
  board.onpointermove = e=>{
    if (drag?.pointer!==e.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7) return;
      drag.ghost=add(board,"span","word-tile tile-ghost",drag.b.textContent);
      ignoreClick=true;
    }
    const {clientX:x,clientY:y}=e;
    drag.ghost.style.left=x+"px";
    drag.ghost.style.top=y+"px";
    const hit=document.elementFromPoint(x,y);
    drag.destination=hit?.closest(".tile-line,.tile-bank");
    line.classList.toggle("drop-active",drag.destination===line);
    drag.at=chosen.length;
    for (const [i,b] of [...line.querySelectorAll("button")].entries()) {
      const r=b.getBoundingClientRect();
      if (drag.at===chosen.length && (y<r.top || (y<=r.bottom && x<r.left+r.width/2))) drag.at=i;
      b.classList.toggle("drop-before",drag.destination===line && drag.at===i);
    }
  };
  function end(e) {
    if (drag?.pointer!==e.pointerId) return;
    const {id,ghost,destination,at}=drag;
    drag=null;
    if (!ghost) return;
    ghost.remove();
    line.classList.remove("drop-active");
    line.querySelector(".drop-before")?.classList.remove("drop-before");
    if (e.type!=="pointerup") return;
    const rest=chosen.filter(n=>n!==id);
    if (destination===bank) update(rest);
    if (destination===line) {
      const from=chosen.indexOf(id);
      rest.splice(from>=0 && from<at ? at-1 : at,0,id);
      update(rest);
    }
  }
  board.onpointerup=board.onpointercancel=board.onlostpointercapture=end;
  paint();
  return {
    selection:()=>chosen,
    restore(ids) {
      if (Array.isArray(ids) && ids.every(id=>indices.includes(id)) && new Set(ids).size===ids.length) {
        chosen=ids;
        paint();
      }
    },
    finish(correct) {
      clear.remove();
      bank.remove();
      line.classList.add(correct?"tile-right":"tile-wrong");
      for (const b of line.querySelectorAll("button")) {
        b.disabled=true;
        if (+b.dataset.id>=parts.length) b.classList.add("tile-trap");
      }
    }
  };
};
