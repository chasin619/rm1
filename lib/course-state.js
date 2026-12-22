// Pure course state transitions shared by browser and tests. No child identity is collected.
export function makeProject(id, now) {
  return {id, createdAt:now, updatedAt:now, phase:"discover", answers:[], messages:[], question:"What kind of adventure sounds most fun?", choices:["Explore new worlds","Solve a mystery","Play a sport","Invent a silly character"], plan:null, rule:"", versions:[], activeVersion:0, tested:false, testedUpgrade:false, prediction:"", reflection:"", quiz:[], completedAt:null};
}
export function normalizePlan(plan) {
  if(!plan||typeof plan!=="object")return null;
  const short=(v,max)=>typeof v==="string"&&v.trim()&&v.length<=max?v.trim():null;
  const title=short(plan.title,80), goal=short(plan.goal,240), mechanic=short(plan.mechanic,240), controls=short(plan.controls,180), ruleQuestion=short(plan.ruleQuestion,160);
  const ruleOptions=Array.isArray(plan.ruleOptions)?[...new Set(plan.ruleOptions.map(x=>short(x,120)).filter(Boolean))].slice(0,3):[];
  if(!title||!goal||!mechanic||!controls||!ruleQuestion||ruleOptions.length<2)return null;
  return {title,goal,mechanic,controls,ruleQuestion,ruleOptions};
}
export function transition(project, event) {
  const p=structuredClone(project);
  switch(event.type) {
    case "answer":
      if(p.phase!=="discover"||p.answers.length>=3||!event.answer?.trim())throw Error("Answer the active question first.");
      p.answers.push(event.answer.trim());p.messages=event.messages;
      if(event.plan){p.plan=event.plan;p.phase="blueprint";p.question="";p.choices=[];}
      else {if(p.answers.length>=3)throw Error("The final answer needs a game design plan.");p.question=event.question;p.choices=event.choices;}
      break;
    case "rule":
      if(p.phase!=="blueprint"||!event.rule?.trim())throw Error("Choose a game rule.");
      p.rule=event.rule.trim();break;
    case "version":
      if(!["blueprint","test","upgrade","complete"].includes(p.phase)||!event.version?.html)throw Error("A valid game is required.");
      if(p.versions.length>=5)throw Error("This project has reached five saved versions. Start a new project to keep creating.");
      p.versions.push(event.version);p.activeVersion=p.versions.length-1;
      if(p.versions.length===1)p.phase="test";
      else if(p.phase==="test"||p.phase==="upgrade")p.phase="upgrade";
      break;
    case "repair-version":
      if(!p.versions[p.activeVersion]||!event.version?.html)throw Error("No game to repair.");
      p.versions[p.activeVersion]={...event.version,label:p.versions[p.activeVersion].label};break;
    case "tested":
      if(p.phase!=="test"||!p.versions.length||!event.confirmed)throw Error("Playtest the first version.");
      p.tested=true;p.phase="upgrade";break;
    case "prediction":
      if(p.phase!=="upgrade"||!event.prediction?.trim())throw Error("Make a prediction first.");
      p.prediction=event.prediction.trim();break;
    case "select-version":
      if(!Number.isInteger(event.index)||!p.versions[event.index])throw Error("Saved version not found.");
      p.activeVersion=event.index;break;
    case "tested-upgrade":
      if(p.phase!=="upgrade"||p.versions.length<2||p.activeVersion===0||!event.confirmed)throw Error("Try the improved version first.");
      p.testedUpgrade=true;break;
    case "reflection":
      if(p.phase!=="upgrade"||p.versions.length<2||!p.tested||!p.testedUpgrade)throw Error("Build and test an improved version first.");
      p.phase="reflect";break;
    case "quiz":
      if(p.phase!=="reflect"||!event.correct||!Number.isInteger(event.index)||event.index!==p.quiz.length||p.quiz.length>=3)throw Error("Answer the current question.");
      p.quiz.push(event.index);break;
    case "complete":
      if(p.phase!=="reflect"||p.quiz.length!==3||!event.text?.trim())throw Error("Finish the reflection and practice questions first.");
      p.reflection=event.text.trim();p.phase="complete";p.completedAt=event.now;break;
    default: throw Error("Unknown course action.");
  }
  p.updatedAt=event.now||p.updatedAt;
  return p;
}
export function progressFor(p) {
  return [Boolean(p.plan),Boolean(p.versions.length),Boolean(p.tested),Boolean(p.testedUpgrade),p.phase==="complete"].filter(Boolean).length;
}
