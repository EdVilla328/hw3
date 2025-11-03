import express from "express";
import fuzzy from "fuzzy";
import fetch from "node-fetch"; 

let app = express();
let disneyApiBaseUrl = "https://api.disneyapi.dev";

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true })); // handles <form method="post">

app.get('/', (req, res)=> {
  res.render('home.ejs');
});

 app.get('/characters', async(req, res)=> {
   try{
     let page = Number(req.query.page || 1);
     let url = `${disneyApiBaseUrl}/character?page=${page}`;
    let response = await fetch(url);
     let data = await response.json();
  
   res.render('characters.ejs',{
     page,
     info: data.info,
     characters:data.data
   });
 }catch (error){
   res.status(500).send('Failed to load characters.')
 }
 });

app.get('/character/:id', async(req, res)=> {
  try{
    let id = req.params.id;
    let response = await fetch (`${disneyApiBaseUrl}/character/${id}`);
    let data = await response.json();

    res.render('characterinfo.ejs',{
      character:data.data
    })
  }catch(error){
    res.status(500).send('Failed to load characters.')
  }
});

app.post('/search', async (req, res) => {
  let searchQuery = (req.body.q || '').trim();
  if (!searchQuery) return res.redirect('/');

  try {
    let response = await fetch(`${disneyApiBaseUrl}/character?name=${encodeURIComponent(searchQuery)}`);
    let data = await response.json();

    let names = data.data.map(character => character.name);
    let matches = fuzzy.filter(searchQuery, names, { pre: '<mark>', post: '</mark>' });
    let charactersByName = new Map(data.data.map(character => [character.name, character]));
    let rankedResults = matches.map(match => ({
      score: match.score,
      highlightedName: match.string,
      character: charactersByName.get(match.original)
    }));

    res.render('search.ejs', {
      rankedResults
    });
  } catch (error) {
    res.status(500).send('Search failed.');
  }
});

app.listen(3000, () => {
  console.log('server started');
});