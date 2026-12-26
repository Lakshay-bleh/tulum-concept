/* The six coffees on tulum.coffee/collections/roasted-coffees. Roast levels, notes, places, process and brewing advice are copied from each product page, 27 December 2026.
   at: stop on the dial (1 light-medium, 2 medium, 3 medium-dark, 4 dark); brews: which of the buttons below its page names; says: the page's own brewing words */
export const STOPS=['Green','Light-medium','Medium','Medium-dark','Dark']
export const BREWS={espresso:'Espresso',filter:'Filter coffee',press:'French press',pour:'Pour-over',aero:'AeroPress',moka:'Moka pot',cold:'Cold or iced'}
const P='https://www.tulum.coffee/products/'
export const SAMPLER=P+'the-ultimate-sampler-box-6-coffees'
export const COFFEES=[
{id:'lumen',at:1,name:'The Lumen Blend',notes:['Orange','Berries','Fruity'],facts:['Light-Medium Roast','100% Arabica'],says:'Pour-over, AeroPress or French press',brews:['pour','aero','press'],href:P+'lumen'},
{id:'thogarihunkal',at:2,name:'Thogarihunkal Washed',notes:['Chocolate','Jaggery','Peanut Chikki'],facts:['Medium Roast','Chikmagalur, Karnataka','Washed'],says:'Espresso, Cold Brew, manual/ filter brew',brews:['espresso','cold','filter'],href:P+'thogarihunkal-medium-roasted-coffee'},
{id:'swell',at:2,name:'The Swell Blend',notes:['Chocolatey','Nutty','Fruity'],facts:['Medium Roast','Chikmagalur'],says:'Filter coffee and all manual brewing methods',brews:['filter','pour','aero','press'],best:['filter'],href:P+'the-swell-blend-specialty-blend'},
{id:'baarbara',at:3,name:'Baarbara HSD',notes:['Hazelnut','Grape','Cocoa','Orange'],facts:['Medium-Dark Roast','Bababudangiri, Chikmagalur','Honey Sun Dried'],says:'Filter Coffee, Espresso, French Press, Cold Brew',brews:['filter','espresso','press','cold'],href:P+'baarbara'},
{id:'pulneys',at:4,name:'Pulneys',notes:['Cacao Nibs','Brown Sugar','Dark Chocolate'],facts:['Dark Roast','Pachalur, Pulney region','Semi Washed'],says:'Moka pot, French press, espresso machine, or a South Indian filter',brews:['moka','press','espresso','filter','cold'],href:P+'pulneys-100-organic-coffee'},
{id:'saigon',at:4,name:'The Saigon Blend',notes:['Toasted Nuts','Cacao'],facts:['Dark Roast','Indian Arabica beans'],says:'Iced manual brew, Vietnamese-style coffee, a hot cappuccino, or an iced black coffee',brews:['cold'],best:['cold'],href:P+'the-saigon-blend-specialty-blend'}]
/* bean colour along the dial, 0 to 4: my own drawing of a roast, not a measurement of Tulum's beans */
export const ROAST=[[0,'#93a06a'],[.3,'#b3a862'],[.55,'#c99d4c'],[.8,'#a86a33'],[1,'#8a4f27'],[2,'#5e331b'],[3,'#3a2015'],[4,'#1d1210']]
