/* Presentation only: canonical gameplay consequences are never replaced. */
(function(root){
'use strict';
const library={
 "protectedPairBlocked": {
  "classic": [
   "Nice try, recruiter! These two have great benefits, matching coffee mugs, and absolutely no interest in updating their résumés.",
   "Their employee satisfaction scores are dangerously high. Even free pizza will not get them to leave.",
   "HR has reviewed your offer and filed it under comedy."
  ],
  "scifi": [
   "Crew loyalty exceeds 99.9%. Your recruitment signal has been redirected to the nearest airlock.",
   "Their crew contract includes excellent oxygen benefits. Transfer declined.",
   "Recruitment beacon received. Crew response: please stop calling this frequency."
  ],
  "tron": [
   "Employee transfer failed. Both users are permanently paired. Have you tried recruiting someone who actually likes you?",
   "ERROR: loyalty token valid. Your recruitment request has been sent to /dev/null.",
   "Paired users detected. Recruitment protocol terminated with extreme politeness."
  ],
  "space": [
   "These officers have sworn allegiance to their fleet. Not even a signing bonus and a private starfighter will change their minds.",
   "Defection denied. Their fleet has better rations and a much nicer hangar.",
   "Recruitment transmission rejected. Apparently your flagship does not offer enough vacation planets."
  ],
  "fantasy": [
   "These companions are bound by an ancient oath, excellent tavern privileges, and a shared hatred of recruiters.",
   "The oath cannot be broken. Not even with a wagon full of gold and unlimited mead.",
   "Your recruitment scroll has been returned with a very rude doodle."
  ],
  "astral": [
   "Their loyalty is written in the stars. Unfortunately, your recruitment offer barely registered as space dust.",
   "The universe has reviewed your proposal. Its answer is a resounding cosmic nope.",
   "Their bond spans galaxies. Your benefits package barely spans a moon."
  ]
 },
 "globalEventFlavor": {
  "emp": {
   "classic": "Someone plugged the kettle into the server rack. Again.",
   "scifi": "An electromagnetic surge is racing through the colony.",
   "tron": "A voltage spike is tearing through the Grid.",
   "space": "An ion storm has struck the fleet's power systems.",
   "fantasy": "A thunder hex has swept through the realm.",
   "astral": "A stellar pulse is washing over the network."
  },
  "zeroDay": {
   "classic": "Congratulations, your antivirus has discovered a problem it cannot pronounce.",
   "scifi": "An unknown exploit has penetrated the station's defenses.",
   "tron": "A rogue instruction has escaped the firewall.",
   "space": "Enemy code has slipped past fleet security.",
   "fantasy": "An unnamed curse has bypassed the protective wards.",
   "astral": "An unfamiliar cosmic anomaly has breached the veil."
  },
  "btcBoom": {
   "classic": "The market is mooning. Even accounting is smiling.",
   "scifi": "Mining yields have surged across the colony.",
   "tron": "The Grid's mining algorithms are running hot.",
   "space": "A lucrative mineral rush has electrified the sector.",
   "fantasy": "The kingdom's mines have struck an extraordinary vein.",
   "astral": "A rare celestial alignment has supercharged production."
  },
  "btcCrash": {
   "classic": "The market fell faster than the office Wi-Fi on Monday.",
   "scifi": "The colony's exchange has entered a steep decline.",
   "tron": "Market indices are falling through the Grid.",
   "space": "The sector's commodity exchange has collapsed.",
   "fantasy": "The royal treasury reports a spectacular market slump.",
   "astral": "A cosmic market contraction has dimmed the outlook."
  },
  "worldwideOutage": {
   "classic": "The entire helpdesk just put its phone on silent.",
   "scifi": "A cascading systems failure threatens every station.",
   "tron": "Multiple critical Grid layers have gone dark.",
   "space": "Power, command and security systems are failing across the sector.",
   "fantasy": "A triple calamity threatens the realm's wards, power and order.",
   "astral": "Three celestial systems are falling out of harmony."
  },
  "marketRecovery": {
   "classic": "Accounting has finally stopped refreshing the panic spreadsheet.",
   "scifi": "The colony's exchange is stabilizing.",
   "tron": "Market nodes are returning to equilibrium.",
   "space": "The sector's markets are climbing out of the wreckage.",
   "fantasy": "The royal merchants report a welcome recovery.",
   "astral": "The cosmic market is finding its balance again."
  },
  "miningRush": {
   "classic": "The mining dashboard is looking suspiciously cheerful.",
   "scifi": "A high-yield mining window has opened.",
   "tron": "A burst of processing opportunity is sweeping the Grid.",
   "space": "A rich resource window has opened in the sector.",
   "fantasy": "Prospectors have found a promising new vein.",
   "astral": "A brief stellar alignment favors mining yields."
  },
  "taxRelief": {
   "classic": "Small businesses finally got an email from finance that wasn't terrifying.",
   "scifi": "Small outposts qualify for a colony relief program.",
   "tron": "Compact networks qualify for a resource rebate.",
   "space": "Small fleets qualify for sector relief.",
   "fantasy": "The crown has offered relief to modest guilds.",
   "astral": "Smaller networks are favored by a rare cosmic reprieve."
  },
  "ransomware": {
   "classic": "Someone clicked the invoice marked DEFINITELY NOT A VIRUS.",
   "scifi": "Hostile code is holding station systems for ransom.",
   "tron": "A ransom process has seized critical Grid resources.",
   "space": "Saboteurs are demanding payment to release fleet systems.",
   "fantasy": "A trickster has placed a ransom curse on the realm's machinery.",
   "astral": "A hostile anomaly is demanding tribute to release its grip."
  },
  "dataBreach": {
   "classic": "The confidential folder was apparently very public.",
   "scifi": "Sensitive colony data has escaped containment.",
   "tron": "Protected data has leaked beyond its assigned sector.",
   "space": "Fleet intelligence has fallen into unauthorized hands.",
   "fantasy": "A spy has opened the guild's sealed ledger.",
   "astral": "A breach in the veil has exposed guarded knowledge."
  },
  "securityPatch": {
   "classic": "IT finally found the update that fixes something.",
   "scifi": "A verified security patch is ready for deployment.",
   "tron": "A trusted repair routine is available on the Grid.",
   "space": "Fleet command has distributed an anti-intrusion update.",
   "fantasy": "A ward-mender has offered a remedy for corrupted enchantments.",
   "astral": "A restorative resonance can mend corrupted energy."
  },
  "botnetOutbreak": {
   "classic": "The office printers are organizing. Nobody likes where this is going.",
   "scifi": "A swarm of compromised machines is spreading across the colony.",
   "tron": "Rogue processes are forming a coordinated botnet.",
   "space": "A hostile drone network has begun transmitting malicious commands.",
   "fantasy": "A swarm of cursed constructs is running amok.",
   "astral": "Corrupted echoes are forming a hostile constellation."
  },
  "emergencyMaintenance": {
   "classic": "Facilities has arrived with a toolbox and a deeply disappointed expression.",
   "scifi": "Emergency engineering teams are standing by.",
   "tron": "Power maintenance routines are ready for execution.",
   "space": "Fleet engineers are offering emergency reactor service.",
   "fantasy": "The guild's master artificers have arrived for urgent repairs.",
   "astral": "Restorative energy is available to mend extinguished systems."
  },
  "hardwareShortage": {
   "classic": "Procurement says the replacement parts are backordered until further notice.",
   "scifi": "Critical hardware shipments are delayed.",
   "tron": "The Grid's spare-component supply is running low.",
   "space": "A supply convoy is late, and engineers are feeling it.",
   "fantasy": "The blacksmith's stock of spare components is dwindling.",
   "astral": "The flow of replacement materials has become unusually scarce."
  },
  "infrastructureUpgrade": {
   "classic": "Management wants an infrastructure upgrade. For once, there's a reward.",
   "scifi": "A colony-wide infrastructure initiative is accepting bids.",
   "tron": "The Grid is inviting rapid node expansion.",
   "space": "Fleet command is sponsoring an infrastructure expansion.",
   "fantasy": "The crown has commissioned an expansion of guild infrastructure.",
   "astral": "An ancient alignment invites networks to expand their foundations."
  },
  "corporateEspionage": {
   "classic": "The new intern knows an alarming amount about the competition.",
   "scifi": "A covert operative has infiltrated corporate communications.",
   "tron": "A spy process is probing confidential Grid channels.",
   "space": "Enemy intelligence agents are snooping around the fleet.",
   "fantasy": "A rival guild has sent a very suspicious traveling merchant.",
   "astral": "A hidden observer is probing the network's secrets."
  },
  "recruitmentDrive": {
   "classic": "Human Resources has a hiring budget and an alarming amount of enthusiasm.",
   "scifi": "The colony is opening a new crew recruitment program.",
   "tron": "The Grid has opened an employee recruitment window.",
   "space": "Fleet command is recruiting specialist officers.",
   "fantasy": "A royal hiring fair has drawn talented adventurers.",
   "astral": "A gathering of gifted travelers offers new recruitment opportunities."
  },
  "hostileTakeover": {
   "classic": "A rival just scheduled a meeting titled Friendly Acquisition.",
   "scifi": "A competing corporation is mounting an aggressive takeover.",
   "tron": "A hostile administrator is attempting to seize control.",
   "space": "A rival command is challenging corporate authority.",
   "fantasy": "A rival guild is pressing an aggressive claim on your holdings.",
   "astral": "A rival power is attempting to impose its influence."
  },
  "laborStrike": {
   "classic": "The staff have discovered the one ticket management cannot close.",
   "scifi": "Station crews are demanding better working conditions.",
   "tron": "Operators have suspended their routines in protest.",
   "space": "Fleet personnel are demanding changes to their conditions.",
   "fantasy": "Guild workers have put down their tools and raised their demands.",
   "astral": "The workforce is refusing to maintain the usual cosmic rhythm."
  },
  "emergencyFunding": {
   "classic": "Finance found a little money under the couch cushions.",
   "scifi": "An emergency relief fund is open for struggling outposts.",
   "tron": "Low-output networks qualify for an emergency resource grant.",
   "space": "Sector command has authorized relief for struggling fleets.",
   "fantasy": "The royal treasury has released aid for modest guilds.",
   "astral": "A reserve of resources has been opened for low-output networks."
  },
  "governmentContract": {
   "classic": "A government contract just appeared. The paperwork is probably longer than the project.",
   "scifi": "The colonial administration has issued an expansion contract.",
   "tron": "The Grid authority has posted a new deployment challenge.",
   "space": "Sector command has opened a competitive computing contract.",
   "fantasy": "The crown seeks a guild capable of expanding its computing network.",
   "astral": "The celestial council is inviting companies to expand their computing capacity."
  },
  "expansionRace": {
   "classic": "Cable management is officially a competitive sport.",
   "scifi": "A rapid network-link challenge has begun.",
   "tron": "The Grid is hosting a connection-building race.",
   "space": "Fleet engineers are competing to establish new links.",
   "fantasy": "Guilds are racing to lay new conduits.",
   "astral": "A contest to create new energy connections has begun."
  },
  "securityChallenge": {
   "classic": "The helpdesk is turning its backlog into a competition.",
   "scifi": "A systems-restoration challenge has opened.",
   "tron": "The Grid is testing its fastest repair operators.",
   "space": "Fleet command is staging a readiness repair contest.",
   "fantasy": "The realm is holding a trial of restoration and repair.",
   "astral": "A celestial trial calls for the restoration of damaged systems."
  },
  "corporateAlliance": {
   "classic": "A joint venture has appeared. Let's hope the group chat is productive.",
   "scifi": "A cooperative colony initiative is seeking partners.",
   "tron": "A shared resource protocol is inviting participants.",
   "space": "Fleet commanders are proposing a joint venture.",
   "fantasy": "The guilds are invited to join a temporary pact.",
   "astral": "A cosmic coalition is seeking willing participants."
  },
  "technologyExpo": {
   "classic": "The trade show is open. Please make sure the demo actually works.",
   "scifi": "The colony is hosting a technology showcase.",
   "tron": "The Grid has opened its performance exhibition.",
   "space": "The sector's technology exposition is accepting competitors.",
   "fantasy": "The royal fair is showcasing the realm's finest working inventions.",
   "astral": "A celestial exhibition celebrates productive networks."
  }
 },
 "interactionFlavor": {
  "auditBlocked": {
   "classic": "The auditors have been shown the exit. Please validate your parking.",
   "scifi": "The inspection team has been denied docking clearance.",
   "tron": "Audit process terminated by a defensive routine.",
   "space": "Fleet inspection clearance has been revoked.",
   "fantasy": "The royal inspectors have been turned away at the gate.",
   "astral": "The inspection has been repelled beyond the veil."
  },
  "auditSuccess": {
   "classic": "The auditors found something. Everyone suddenly has a meeting.",
   "scifi": "The inspection team has completed its sweep.",
   "tron": "Audit routine completed. Equipment is being recalled.",
   "space": "Fleet inspectors have completed their operation.",
   "fantasy": "The royal inspectors have finished their examination.",
   "astral": "The cosmic inspection has completed its sweep."
  },
  "headHunterBlocked": {
   "classic": "Recruitment failed. The candidate did not even accept the calendar invite.",
   "scifi": "The crew transfer has been stopped.",
   "tron": "Employee transfer protocol denied.",
   "space": "The attempted defection has been blocked.",
   "fantasy": "The guild's recruitment attempt has failed.",
   "astral": "The attempted transfer has been repelled."
  },
  "sealCountered": {
   "classic": "That deal was sealed, until another recruiter found the scissors.",
   "scifi": "A second transfer request has overridden the first agreement.",
   "tron": "A rival recruitment process has challenged the sealed agreement.",
   "space": "A new defection bid has challenged the signed agreement.",
   "fantasy": "A second recruiter has challenged the signed pact.",
   "astral": "A new claim has disrupted the sealed agreement."
  },
  "assistanceRequested": {
   "classic": "Time to see who answers the office group chat.",
   "scifi": "An emergency assistance signal is being broadcast.",
   "tron": "A help request has been sent to neighboring nodes.",
   "space": "A support transmission is being sent to the other fleets.",
   "fantasy": "A messenger has departed seeking help from rival guilds.",
   "astral": "A call for aid is echoing across the stars."
  },
  "assistanceDeclined": {
   "classic": "Apparently everyone is out of office.",
   "scifi": "The requested support has been declined.",
   "tron": "No assistance protocol was authorized.",
   "space": "The support request was declined by fleet command.",
   "fantasy": "The requested guild assistance has been declined.",
   "astral": "The call for aid has met a refusal."
  },
  "tradeAccepted": {
   "classic": "A trade has been agreed. Procurement can finally close a ticket.",
   "scifi": "The exchange agreement has been accepted.",
   "tron": "Resource exchange protocol accepted.",
   "space": "The fleet exchange has been authorized.",
   "fantasy": "The trading pact has been accepted.",
   "astral": "The exchange has been accepted under the stars."
  },
  "tradeDeclined": {
   "classic": "The offer has been placed in the very special folder labeled No.",
   "scifi": "The proposed exchange has been declined.",
   "tron": "Exchange request rejected.",
   "space": "The fleet has declined the exchange proposal.",
   "fantasy": "The merchants have refused the proposed bargain.",
   "astral": "The stars have declined to align for this exchange."
  }
 }
};
const titles={"classic": "RECRUITMENT DENIED!", "scifi": "TRANSFER REQUEST REJECTED", "tron": "ACCESS DENIED", "space": "DEFECTION FAILED", "fantasy": "THE LOYALTY OATH HOLDS", "astral": "COSMIC BOND UNBROKEN"};
const last=new Map();let dialog=null,pending=false;
function theme(){const t=root.document?.documentElement?.dataset?.wiredStyle;return titles[t]?t:'classic';}
function event(id,t=theme()){return library.globalEventFlavor[id]?.[t]||library.globalEventFlavor[id]?.classic||'';}
function interaction(id,t=theme()){return library.interactionFlavor[id]?.[t]||library.interactionFlavor[id]?.classic||'';}
function withFlavor(id,text){const f=interaction(id);return f?f+' — '+text:text;}
function blocked(t=theme(),random=Math.random){if(!titles[t])t='classic';const pool=library.protectedPairBlocked[t],previous=last.get(t),available=pool.filter(x=>x!==previous);const text=available[Math.min(available.length-1,Math.floor(random()*available.length))];last.set(t,text);return {title:titles[t],text};}
function isProtectedError(error){return /matching classification pair is protected from theft/i.test(String(error||''));}
function showProtected(){if(pending||dialog?.open)return false;pending=true;
 const show=()=>{const ms=root.WiredPhysical?.remaining?.()||0;if(ms>0){root.setTimeout(show,ms+16);return;}
 pending=false;const doc=root.document;if(!doc?.body)return;const message=blocked();if(!dialog){dialog=doc.createElement('dialog');dialog.className='wired-dynamic-dialog wd-announcement wired-protected-announcement';doc.body.append(dialog);dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close()});}
 const add=(tag,cls,text)=>{const el=doc.createElement(tag);el.className=cls;el.textContent=text;return el;};dialog.replaceChildren();dialog.style.setProperty('--wd-accent',({classic:'#70BD46',scifi:'#42d9ff',tron:'#00e8ff',space:'#e5bd69',fantasy:'#c5a06b',astral:'#bca5ff'})[theme()]);const hero=add('div','wd-hero','');hero.append(add('div','wd-emblem','🔒'),add('div','wd-broadcast','HOUSE RULE PROTECTION ACTIVE'));const button=add('button','wd-primary','CONTINUE');button.type='button';button.onclick=()=>dialog.close();dialog.append(hero,add('h2','',message.title),add('p','wd-flavor',message.text),add('p','wd-consequence','Neither employee can be stolen while the matching pair is protected. No card or move consumed.'),button);root.WiredAudio?.play('blocked');if(!dialog.open)dialog.showModal();};show();return true;
}
root.WiredThemedAnnouncements={event,interaction,withFlavor,blocked,isProtectedError,showProtected};
})(typeof window!=='undefined'?window:globalThis);
