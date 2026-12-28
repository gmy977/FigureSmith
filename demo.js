'use strict';

// Synthetic teaching panels. Repaint at the destination resolution, including thumbnails.
function demoPanels() {
  const colors = ['#2861cd', '#009c8d', '#ed7947'];
  const ink = '#222b38';
  const names = ['Response kinetics', 'Signal intensity', 'Feature projection', 'Peak distribution'];
  function draw(ctx, index) {
    let seed = 812;
    const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const noise = () => random() + random() + random() + random() - 2;
    function text(value, x, y, align = 'center', size = 19, color = ink) {
      ctx.fillStyle = color;
      ctx.font = `${size}px Arial, sans-serif`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillText(value, x, y);
    }
    function path(points, color, width = 2, fill = false) {
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.strokeStyle = ctx.fillStyle = color;
      ctx.lineWidth = width;
      if (fill) ctx.fill(); else ctx.stroke();
    }
    function dot(x, y, radius, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fill();
    }
    const heat = index === 1;
    const right = heat ? 502 : 574;
    const X = f => 84 + f * (right - 84);
    const Y = f => 329 - f * 276;
    const xticks = index === 2 ? [-4, -2, 0, 2, 4] : [0, 2, 4, 6, 8, 10];
    const yticks = heat ? [1, 10, 20, 30, 40] : index === 2 ? [-4, -2, 0, 2, 4] : [0, 25, 50, 75, 100];
    const groups = ['Ref', 'Low', 'High'];
    path([[84,53],[84,329],[right,329]], ink, 2.4);
    yticks.forEach((tick,i) => {
      const y = Y(i / (yticks.length - 1));
      path([[77,y],[84,y]],ink);
      text(tick, 69, y, 'right');
    });
    if (index !== 3) xticks.forEach((tick,i) => {
      const x = X(i / (xticks.length - 1));
      path([[x,329],[x,336]],ink);
      text(tick,x,351);
    });
    text(['Time (s)', 'Time (s)', 'Component 1', 'Input level'][index], X(.5),384,'center',22);
    ctx.save();
    ctx.translate(17,191);
    ctx.rotate(-Math.PI/2);
    text(['Response (%)','Sensor','Component 2','Peak (%)'][index],0,0,'center',22);
    ctx.restore();
    if (index === 0 || index === 2) {
      groups.forEach((group,k) => {
        const x = 175 + k * 124;
        if (!index) path([[x-16,20],[x+16,20]],colors[k],4);
        dot(x,20,6,colors[k]);
        text(group,x+25,21,'left');
      });
    }
    if (heat) {
      const scale = ['#25205c','#304386','#226e9f','#159b9b','#51c4a3','#bce682','#fff198'];
      function color(v) {
        const f = Math.max(0, Math.min(5.999, v * 6));
        const i = Math.floor(f);
        const rgb = [1,3,5].map(j => {
          const c = n => parseInt(scale[n].slice(j,j+2),16);
          return Math.round(c(i) + (c(i+1)-c(i)) * (f-i));
        });
        return `rgb(${rgb})`;
      }
      for (let j=0; j<40; j++) {
        const t = j / 40;
        const peak = .18 + .65*t + .05*Math.sin(t*12) + noise()*.035;
        for (let i=0; i<60; i++) {
          const d = i/60 - peak;
          ctx.fillStyle = color(.12 + .78*Math.exp(-55*d*d) + .21*Math.exp(-70*(d+.42)**2) + noise()*.19);
          ctx.fillRect(X(i/60), Y((j+1)/40), 7.1, 7);
        }
      }
      for (let i=0; i<276; i++) {
        ctx.fillStyle = color(i/275);
        ctx.fillRect(521,328-i,16,1.5);
      }
      [0,.5,1].forEach(v => text(v.toFixed(1),545,Y(v),'left',18));
      return;
    }
    ctx.beginPath();
    ctx.rect(84,53,490,276);
    ctx.clip();
    colors.forEach((color,k) => {
      if (index === 0) {
        const points = Array.from({length:61}, (_,i) => {
          const t=i/60;
          const y=.07+(.28+.26*k)/(1+Math.exp(11*(.45-.078*k-t)))+.036*Math.sin(t*13+k)+noise()*.018;
          return [X(t),Y(y)];
        });
        const edge = sign => points.map(([x,y]) => [x,y+sign*(10+random()*8)]);
        path(edge(1).concat(edge(-1).reverse()),color+'38',0,true);
        path(points,color,4);
        points.forEach(([x,y],i) => { if (i%6 === 0) dot(x,y,5.5,color); });
      } else if (index === 2) {
        const x = X([.24,.53,.77][k]), y = Y([.36,.7,.33][k]);
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate([-.58,.25,-.64][k]);
        ctx.beginPath();
        ctx.ellipse(0,0,102,49,0,0,Math.PI*2);
        ctx.fillStyle = color+'14';
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth=2;
        ctx.stroke();
        for(let j=0;j<185;j++) dot(noise()*82,noise()*39,4,color+'ac');
        ctx.restore();
      } else {
        const x = X((k+.5)/3);
        const median = [.32,.56,.77][k];
        const vals = Array.from({length:70}, () => median + noise() * [.17,.23,.14][k]).sort((a,b)=>a-b);
        const edge = sign => Array.from({length:101},(_,i)=>{
          const y=vals[0] + i/100*(vals[vals.length-1]-vals[0]);
          const density=vals.reduce((sum,v)=>sum+Math.exp(-350*(y-v)**2),0);
          return [x+sign*density*1.65,Y(y)];
        });
        const shape=edge(1).concat(edge(-1).reverse());
        path(shape,color+'50',0,true);
        path(shape,color,2.5);
        vals.forEach(v=>dot(x+noise()*16,Y(v),3.5,color+'bb'));
        path([[x,Y(vals[1])],[x,Y(vals[68])]],ink,2);
        path([[x,Y(vals[17])],[x,Y(vals[52])]],ink,10);
        dot(x,Y(vals[35]),4,'white');
      }
    });
  }
  return names.map((name, index) => ({
    name, demo: true,
    paint(ctx) {
      ctx.save();
      draw(ctx,index);
      ctx.restore();
      if (index === 3) {
        ctx.font = '19px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = ink;
        ['Ref','Low','High'].forEach((s,i)=>ctx.fillText(s,84+(i+.5)*490/3,358));
      }
    }
  }));
}
