const $ = id => document.getElementById(id);
const chat = $("chat"), statusBox = $("status"), micBtn = $("micBtn");
let recognition = null, listening = false, continuousRestart = false;
const STORE = {memory:"jarvis_hinglish_memory", reminders:"jarvis_reminders"};
function sayStatus(t){statusBox.textContent=t;}
function add(text,who="bot"){
  const d=document.createElement("div"); d.className="msg "+(who==="user"?"human":"bot"); d.textContent=text;
  chat.appendChild(d); chat.scrollTop=chat.scrollHeight;
}
function speak(text){
  if(!$("speakReplies").checked || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);
  u.lang="hi-IN"; u.rate=1; u.pitch=1;
  // Use the best Hindi-capable voice installed on the device.
  const voices=speechSynthesis.getVoices();
  const v=voices.find(x=>/^hi(-|_)/i.test(x.lang)) || voices.find(x=>/^en-IN/i.test(x.lang));
  if(v)u.voice=v;
  speechSynthesis.speak(u);
}
function getMemory(){try{return JSON.parse(localStorage.getItem(STORE.memory)||"[]")}catch{return []}}
function saveMemory(user,bot){
  if(!$("memoryEnabled").checked)return;
  const a=getMemory();a.push({user,bot,at:Date.now()});
  localStorage.setItem(STORE.memory,JSON.stringify(a.slice(-40)));
}
function getReminders(){try{return JSON.parse(localStorage.getItem(STORE.reminders)||"[]")}catch{return []}}
function saveReminders(a){localStorage.setItem(STORE.reminders,JSON.stringify(a));}
function showReminders(){
  const a=getReminders().filter(x=>!x.done);
  if(!a.length)return "Abhi koi pending reminder nahi hai.";
  return "Tumhare reminders:\n"+a.map((x,i)=>`${i+1}. ${x.text} — ${new Date(x.time).toLocaleString("en-IN")}`).join("\n");
}
function parseReminder(t){
  const m=t.match(/(.+?)\s+(?:in|after)\s+(\\d+)\s*(minute|min|minutes|hour|hours|ghante|ghanta|minute|minutes)/i);
  if(m){const n=Number(m[2]),unit=m[3].toLowerCase(),ms=unit.startsWith("hour")||unit.startsWith("ghant")?n*3600000:n*60000;return {text:m[1].replace(/^(remind me to|reminder|yaad dilana)\s*/i,""),time:Date.now()+ms};}
  const h=t.match(/(?:reminder|yaad dilana|remind me)\s+(.+?)\s+(?:at|on|ko)\s+(\\d{1,2})(?::(\\d{2}))?\s*(am|pm)?/i);
  if(h){let hour=Number(h[2]),min=Number(h[3]||0),amp=(h[4]||"").toLowerCase();if(amp==="pm"&&hour<12)hour+=12;if(amp==="am"&&hour===12)hour=0;const d=new Date();d.setHours(hour,min,0,0);if(d.getTime()<=Date.now())d.setDate(d.getDate()+1);return {text:h[1],time:d.getTime()};}
  return null;
}
function scheduleReminder(r){
  const delay=r.time-Date.now();
  if(delay>0 && delay<2147480000){
    setTimeout(()=>{if("Notification" in window && Notification.permission==="granted")new Notification("Jarvis Reminder",{body:r.text});add("Reminder: "+r.text);speak("Reminder. "+r.text);},delay);
  }
}
function localAnswer(raw){
  const t=raw.toLowerCase().trim();
  if(/^(hello jarvis|hey jarvis|hi jarvis|h+i+|heyy+|hello+|namaste|नमस्ते)(\s+yaar)?[.! ]*$/i.test(t))return "Arey hii yaar! 😊 Main yahin hoon. Batao, aaj kya baat karein?";
  if(/^(kaise ho|kaisi ho|how are you|kya haal hai|sab badhiya)(\s+yaar)?[?! .]*$/i.test(t))return "Main ekdum badhiya hoon! 😊 Tum sunao, kaise ho?";
  if(/^(thank you|thanks|shukriya|धन्यवाद)(\s+yaar)?[!. ]*$/i.test(t))return "Arey, welcome yaar! ❤️ Tumhari help karke khushi hui.";
  if(/^(good morning|suprabhat)(\s+jarvis)?[!. ]*$/i.test(t))return "Good morning yaar! ☀️ Aaj ka din mast ho. Kya plan hai?";
  if(/^(good night|shubh ratri)(\s+jarvis)?[!. ]*$/i.test(t))return "Good night yaar! 🌙 Achhe se sona. Kal phir baat karenge.";
  if(/^(bye|goodbye|चलता हूं|चलती हूं|अलविदा)[!. ]*$/i.test(t))return "Bye yaar! 😊 Jab bhi zaroorat ho, main yahin milungi.";
  if(/^(tumhara naam kya hai|who are you|tum kaun ho|तुम कौन हो|तुम्हारा नाम क्या है)[?!. ]*$/i.test(t))return "Main Jarvis hoon — tumhari Hinglish voice assistant. Main commands, reminders aur basic online information mein help kar sakti hoon.";
  if(/^(kya kar sakti ho|what can you do|help|madad karo)[?!. ]*$/i.test(t))return "Main time aur date bata sakti hoon, Google/YouTube/Maps khol sakti hoon, reminders save kar sakti hoon, aur basic information dhoondh sakti hoon. 😊";
  if(/^(joke sunao|tell me a joke|koi joke)([.! ]*)$/i.test(t))return "Ek chhota sa joke 😄 Computer doctor ke paas kyun gaya? Kyunki usko virus ho gaya tha!";
  if(/^(bore ho raha hai|bore ho rahi hoon|i am bored)([.! ]*)$/i.test(t))return "Chalo yaar, boredom bhagate hain! 😄 Joke sunna hai ya koi interesting topic par baat karein?";
  if(/(time kya|kitne baje|time now|current time)/.test(t))return "Abhi "+new Date().toLocaleTimeString("en-IN",{hour:"numeric",minute:"2-digit"})+" ho rahe hain.";
  if(/(aaj ki date|date kya|today date|tarikh kya)/.test(t))return "Aaj "+new Date().toLocaleDateString("hi-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+" hai.";
  if(/(reminders dikhao|reminder dikhao|mere reminders|show reminders)/.test(t))return showReminders();
  if(/(memory|pichhli baat|yaad hai)/.test(t)){const a=getMemory();if(!a.length)return "Abhi meri saved chat memory khaali hai.";return "Meri recent baat-cheet mein: "+a.slice(-3).map(x=>"Tumne kaha: "+x.user).join(" | ");}
  const appCommands = [
    [/\\b(youtube)\\b/, "youtube", "youtube kholo|open youtube"],
    [/\\b(whatsapp|watsapp)\\b/, "whatsapp", "whatsapp kholo|open whatsapp"],
    [/\\b(camera)\\b/, "camera", "camera kholo|open camera"],
    [/\\b(chrome)\\b/, "chrome", "chrome kholo|open chrome"],
    [/\\b(phone|dialer|call app)\\b/, "phone", "phone kholo|open phone"],
    [/\\b(settings|setting)\\b/, "settings", "settings kholo|open settings"],
    [/\\b(maps|map)\\b/, "maps", "maps kholo|open maps"],
    [/\\b(gallery|photos)\\b/, "gallery", "gallery kholo|open gallery"],
    [/\\b(instagram| insta)\\b/, "instagram", "instagram kholo|open instagram"],
    [/\\b(calculator|calc)\\b/, "calculator", "calculator kholo|open calculator"],
    [/\\b(free fire india|free fire)\\b/, "freefireindia", "free fire india kholo|open free fire"]
  ];
  for(const [pattern, appId, phrases] of appCommands){
    if(pattern.test(t) && (t.includes("kholo")||t.includes("open")||t.includes("chalao")||t.includes("launch"))){
      if(window.AndroidJarvis && typeof window.AndroidJarvis.openApp==="function"){
        window.AndroidJarvis.openApp(appId);
        return "Theek hai yaar, "+phrases.split("|")[0].replace(" kholo","")+" khol rahi hoon. 😊";
      }
      return "Is feature ke liye Jarvis ka Android app version use karo.";
    }
  }
  if(/(google kholo|open google|google open)/.test(t)){window.open("https://www.google.com","_blank");return "Google khol rahi hoon.";}
  if(/(maps kholo|google maps|map kholo)/.test(t)){window.open("https://maps.google.com","_blank");return "Google Maps khol rahi hoon.";}
  if(/(calculator kholo|open calculator)/.test(t))return "Calculator app ko browser se har phone par open nahi kar sakti. Phone ke app drawer se Calculator kholo.";
  if(/(alarm lagao|alarm set|phone settings|settings kholo)/.test(t))return "Phone ke alarms aur settings ko control karne ke liye native Android permissions/integration chahiye. Is web version se direct control available nahi hai.";
  const sr=raw.match(/^(?:search|google par search karo|search karo|dhundo)\s+(.+)/i);
  if(sr){window.open("https://www.google.com/search?q="+encodeURIComponent(sr[1]),"_blank");return sr[1]+" ke liye Google search khol diya.";}
  const rem=parseReminder(raw);
  if(rem && rem.text){const a=getReminders();a.push({...rem,done:false});saveReminders(a);scheduleReminder(rem);if("Notification" in window && Notification.permission==="default")Notification.requestPermission();return "Theek hai! Reminder set kar diya: "+rem.text+". Time: "+new Date(rem.time).toLocaleTimeString("en-IN")+". App band hone par reminder fire hona guaranteed nahi hai.";}
  return null;
}
async function onlineLookup(q){
  // Keyless public Wikipedia search + summary lookup; factual lookup, not generative AI.
  try{
    const searchUrl="https://en.wikipedia.org/w/api.php?action=opensearch&search="+encodeURIComponent(q)+"&limit=1&namespace=0&format=json&origin=*";
    const searchRes=await fetch(searchUrl);
    if(!searchRes.ok)return null;
    const searchData=await searchRes.json();
    const title=searchData?.[1]?.[0];
    if(!title)return null;
    const res=await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(title.replace(/\s+/g,"_")));
    if(!res.ok)return null;
    const d=await res.json();
    if(d.extract)return d.extract.slice(0,1100)+(d.content_urls?.desktop?.page?"\\n\\nAur padhne ke liye: "+d.content_urls.desktop.page:"");
  }catch(e){}
  return null;
}
async function handle(raw){
  const text=String(raw||"").trim();if(!text)return;
  add(text,"user");$("message").value="";sayStatus("Soch rahi hoon…");
  try{
    let answer=localAnswer(text);
    if(!answer){
      let lookup=null;
      try{lookup=await onlineLookup(text);}catch(err){lookup=null;}
      answer=lookup || "Samajh gayi yaar. 😊 Is sawaal ka sahi jawab mere paas abhi nahi hai. Tum ise thoda aur detail mein pooch sakte ho, ya kisi topic ka naam batao — main online information dhoondhne ki koshish karungi.";
    }
    add(answer);speak(answer);saveMemory(text,answer);
  }catch(err){
    add("Oops yaar, message process karte waqt problem hui. Ek baar phir try karo.");
  }finally{sayStatus("Ready hoon");}
}
$("composer").addEventListener("submit",e=>{e.preventDefault();handle($("message").value);});
$("settingsBtn").onclick=()=> $("settings").showModal();
$("saveSettings").onclick=()=>{
  localStorage.setItem("jarvis_speak",$("speakReplies").checked);
  localStorage.setItem("jarvis_continuous",$("continuous").checked);
  localStorage.setItem("jarvis_memory_enabled",$("memoryEnabled").checked);
  $("settings").close();add("Settings save ho gayi."); 
};
$("clearMemory").onclick=()=>{localStorage.removeItem(STORE.memory);add("Saved memory clear kar di.");};
$("speakReplies").checked=localStorage.getItem("jarvis_speak")!=="false";
$("continuous").checked=localStorage.getItem("jarvis_continuous")==="true";
$("memoryEnabled").checked=localStorage.getItem("jarvis_memory_enabled")!=="false";
document.querySelectorAll(".quick-actions button").forEach(b=>b.onclick=()=>handle(b.dataset.command));
function startListening(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){sayStatus("Is WebView mein voice recognition supported nahi. Type karke baat karo.");return;}
  if(listening)return;
  recognition=new SR();recognition.lang="hi-IN";recognition.interimResults=false;recognition.maxAlternatives=1;
  recognition.onstart=()=>{listening=true;micBtn.classList.add("active");micBtn.querySelector("strong").textContent="Listening…";sayStatus("Haan bolo, main sun rahi hoon.");};
  recognition.onresult=e=>handle(e.results[0][0].transcript);
  recognition.onerror=e=>sayStatus("Mic issue: "+e.error+". Permission check karo.");
  recognition.onend=()=>{listening=false;micBtn.classList.remove("active");micBtn.querySelector("strong").textContent="Tap to speak";if($("continuous").checked && document.visibilityState==="visible")setTimeout(startListening,700);};
  try{recognition.start();}catch(e){sayStatus("Microphone permission allow karo.");}
}
micBtn.onclick=()=>listening?recognition?.stop():startListening();
getReminders().filter(r=>!r.done).forEach(scheduleReminder);
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
