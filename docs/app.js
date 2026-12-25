"use strict";
const $ = id => document.getElementById(id);
const factors = ["Compensation","Job security","Work-life balance","Career progression","Organizational culture","Job content","Benefits","Supervisors","Colleagues"];
let jobs, weights, active, example, changed, results;
const jobName = i => jobs[i].name.trim() || "Job " + (i+1);
const count = () => +$("count").value;
const make = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};

function initialize(demo) {
  if (changed && !confirm("Replace your current entries with " + (demo ? "the example?" : "the default settings?"))) return;
  jobs = Array.from({length:10}, (_,i) => ({
    name: "Job " + (i+1), ranges: factors.map(() => [0,100])
  }));
  weights = factors.map(() => 1);
  example = demo;
  changed = false;
  if (demo) {
    weights = [4,2,5,3,2,5,1,3,2];
    jobs[0] = {name:"Product analyst",ranges:[[65,90],[40,85],[61,95],[60,100],[45,95],[66,96],[40,85],[45,90],[55,95]]};
    jobs[1] = {name:"Data scientist",ranges:[[71,100],[30,95],[30,78],[40,100],[30,90],[51,98],[40,90],[20,85],[35,95]]};
    jobs[2] = {name:"Consultant",ranges:[[65,99],[30,94],[18,57],[50,99],[28,87],[35,94],[25,90],[20,87],[25,85]]};
  }
  $("count").value = demo ? 3 : 2;
  selectJob(0);
  compare(false);
}

function selectJob(index) {
  active = index;
  $("selected").replaceChildren(...jobs.slice(0,count()).map((_,i) => new Option((i+1)+" · "+jobName(i),i)));
  $("selected").value = index;
  $("name").value = jobs[index].name;
  $("next").hidden = count() === 1;
  $("next").textContent = index === count()-1 ? "First job ↻" : "Next job →";
  $("factors").replaceChildren();
  factors.forEach((label,i) => {
    const row = make("div", undefined, "grid factor");
    const range = jobs[index].ranges[i];
    row.innerHTML = `<span>${label}</span>
      <label class="weight"><input type="range" min="0" max="5" aria-label="${label} weight"><b></b></label>
      <div class="bounds">
        <input type="number" min="0" max="100" aria-label="${label} minimum">
        <div class="slider"><input type="range" min="0" max="100" aria-label="${label} lower slider"><input type="range" min="0" max="100" aria-label="${label} upper slider"></div>
        <input type="number" min="0" max="100" aria-label="${label} maximum">
      </div>`;
    const [weight,lo,left,right,hi] = row.querySelectorAll("input");
    const slider = row.querySelector(".slider");
    function refresh() {
      weight.value = weights[i];
      row.querySelector("b").textContent = weights[i];
      row.classList.toggle("off", !weights[i]);
      left.value = lo.value = range[0];
      right.value = hi.value = range[1];
      slider.style.setProperty("--lo",range[0]+"%");
      slider.style.setProperty("--hi",range[1]+"%");
      left.style.zIndex = range[1] === 100 ? 2 : 1;
      left.setAttribute("aria-valuetext", range[0]+" of 100");
      right.setAttribute("aria-valuetext", range[1]+" of 100");
    }
    function update(k,value) {
      const n = Math.round(Number(value));
      range[k] = k ? Math.max(range[0],Math.min(100,n)) : Math.min(range[1],Math.max(0,n));
      refresh();
      edited();
    }
    weight.oninput = () => { weights[i] = +weight.value; refresh(); edited(); };
    [left,right].forEach((input,k) => input.oninput = () => update(k,input.value));
    [lo,hi].forEach((input,k) => {
      input.onfocus = () => input.select();
      input.onchange = () => input.value === "" ? refresh() : update(k,input.value);
      input.onkeydown = e => { if (e.key === "Enter") input.blur(); };
    });
    slider.onclick = e => {
      if (e.target !== slider) return;
      const x = 100*(e.offsetX-8)/(slider.clientWidth-16);
      update(x < (range[0]+range[1])/2 ? 0 : 1,x);
    };
    refresh();
    $("factors").append(row);
  });
}

function edited() {
  changed = true;
  example = false;
  $("example").hidden = true;
  results = null;
  $("plot").replaceChildren();
  $("explain").hidden = true;
  const valid = weights.some(Boolean);
  $("run").disabled = !valid;
  $("warning").textContent = valid ? "" : "Give at least one factor a positive weight.";
  $("status").textContent = valid ? "Run the comparison to see your updated estimates." : $("warning").textContent;
}

function compare(scroll) {
  if (!weights.some(Boolean)) return;
  $("run").disabled = false;
  $("warning").textContent = "";
  $("example").hidden = !example;
  $("explain").hidden = false;
  const names = jobs.slice(0,count()).map((_,i) => jobName(i));
  results = names.map((name,i) => {
    const stats = simulate(estimate(jobs[i].ranges, weights));
    return {...stats, points:density(stats), name:names.filter(n=>n===name).length>1 ? name+" ("+(i+1)+")" : name};
  }).sort((a,b) => b.quartiles[1]-a.quartiles[1]);
  $("status").textContent = "10,000 simulations per job" + (count()>1 ? " · Highest median first" : "");
  const table = document.querySelector("tbody");
  table.replaceChildren();
  for (const {name,quartiles:[low,mid,high],mean,sd} of results) {
    const row = make("tr");
    row.append(make("th",name),make("td",mid.toFixed(1)),make("td",low.toFixed(1)+"–"+high.toFixed(1)),make("td",mean.toFixed(1)),make("td",sd.toFixed(2)));
    table.append(row);
  }
  const same = results.every(r => r.mean===results[0].mean && r.sd===results[0].sd);
  $("note").textContent = count()>1 && same
    ? "These jobs have identical model estimates. Any differences in the curves or quartiles are simulation noise."
    : "Mean and standard deviation (SD) come from the model. A wider curve means more uncertainty.";
  draw();
  if (scroll) {
    $("results").focus({preventScroll:true});
    $("results").scrollIntoView({block:"start"});
  }
}

function draw() {
  if (!results) return;
  const plot = $("plot");
  plot.replaceChildren();
  const min = Math.min(...results.map(r => r.points[0][0]));
  const max = Math.max(...results.map(r => r.points.at(-1)[0]));
  const step = [1,2,5,10,20,25,50,100].find(n => n >= (max-min)/(plot.clientWidth<350 ? 4 : 6)) || 100;
  const start = Math.floor(min/step)*step - (min%step===0 ? step : 0);
  const end = Math.ceil(max/step)*step + (max%step===0 ? step : 0);
  const x = v => (v-start)/(end-start)*1000;
  const axis = make("div",undefined,"ticks");
  for (let t=start;t<=end;t+=step) {
    const tick = make("span",t);
    tick.style.left = x(t)/10+"%";
    axis.append(tick);
  }
  for (const [i,r] of results.entries()) {
    const title = make("div",undefined,"row caption");
    title.append(make("b",r.name),make("span","Median "+r.quartiles[1].toFixed(1)));
    const graph = make("div",undefined,"graph");
    graph.style.setProperty("--grid",100*step/(end-start)+"%");
    const [a,,b] = r.quartiles.map(x);
    const path = r.points.map(([v,y]) => x(v).toFixed(2)+","+(100-97*y).toFixed(2)).join(" ");
    const marks = r.quartiles.map(q => `<path d="M${x(q)} 0V100" vector-effect="non-scaling-stroke"/>`).join("");
    graph.innerHTML = `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="shade${i}"><rect x="${a}" width="${b-a}" height="100"/></clipPath></defs>
      ${r.sd ? `<polygon points="${path}" fill="#c8e1eb"/>
      <polygon points="${path}" clip-path="url(#shade${i})" fill="#81b3c5"/>
      <polyline points="${path}" fill="none" stroke="#155d73" stroke-width="2" vector-effect="non-scaling-stroke"/>` : ""}
      <g stroke="#182f3b" stroke-width="${r.sd ? 1.4 : 3}" stroke-dasharray="${r.sd ? '4 3' : 'none'}">${marks}</g></svg>`;
    plot.append(title,graph);
  }
  plot.append(axis);
}

for (let i=1;i<=10;i++) $("count").add(new Option(i,i));
$("count").onchange = () => { selectJob(Math.min(active,count()-1)); edited(); };
$("selected").onchange = () => selectJob(+$("selected").value);
$("name").oninput = () => {
  jobs[active].name = $("name").value;
  $("selected").options[active].text = (active+1)+" · "+jobName(active);
  edited();
};
$("next").onclick = () => selectJob((active+1)%count());
$("run").onclick = () => compare(true);
$("back").onclick = () => { $("count").focus({preventScroll:true}); $("editor").scrollIntoView(); };
$("demo").onclick = () => initialize(true);
$("reset").onclick = () => initialize(false);
$("help").onclick = () => document.querySelector("dialog").showModal();
initialize(false);
window.addEventListener("resize",draw);
