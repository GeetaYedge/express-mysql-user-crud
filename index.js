const {faker} = require('@faker-js/faker');
const mysql = require("mysql2");
const express= require("express");
const app= express();
const path = require("path")
const methodOverride = require("method-override")

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended: true}))

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'delta_app',
});

let getRandomUser=()=> {
  return [
   faker.string.uuid(),
   faker.internet.username(),
   faker.internet.email(),
   faker.internet.password(),

];
}

//let q ="INSERT INTO user (id, username, email, password) VALUES ?";
//let data = [];
//for(let i=0; i<=100; i++){
//  data.push(getRandomUser());
//}
//


app.get("/",(req,res)=>{
  let q = `SELECT COUNT(*) FROM user`;
  try{
  connection.query(q, (err, result)=>{
    if(err)throw err;
    let count =result[0]["COUNT(*)"];
    res.render("home.ejs",{count});
  })
} catch {
  console.log(err);
  res.render("Some error in DB")
}
})

app.get("/user",(req,res)=>{
 let q = `Select * FROM user`;
  try{
  connection.query(q, (err, users)=>{
    if(err)throw err;
    res.render("showusers.ejs" ,{users})
  
  })
} catch {
  console.log(err);
  res.render("Some error in DB")
}
})

app.get("/user/:id/edit",(req,res)=>{
  let {id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;
   try{
  connection.query(q, (err, result)=>{
    if(err)throw err;
    let user = result[0];
    res.render("edit.ejs",{user});
  })
} catch {
  console.log(err);
  res.render("Some error in DB")
}
})

app.patch("/user/:id",(req,res)=>{
  let {id } = req.params;
  let {password: formPass, username: newUsername} = req.body;
  let q = `SELECT * FROM user WHERE id='${id}'`;
  try{
  connection.query(q, (err, result)=>{
    if(err)throw err;
    let user = result[0];
    if(formPass != user.password){
      res.send("WRONG password")
    } else {
      let q2 = `UPDATE user SET username = '${newUsername}' WHERE id='${id}'`;
      connection.query(q2 ,(err,result)=>{
        if(err) throw err;
        res.redirect("/user")
      })

    }
  })
} catch {
  console.log(err);
  res.render("Some error in DB")
}
})

app.get("/user/new",(req,res)=>{
res.render("new.ejs")
})

app.post("/user", (req, res) => {
  let { username, email, password } = req.body;
  let id = faker.string.uuid();

  let q = "INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)";

  connection.query(q, [id, username, email, password], (err) => {
    if (err) return res.send("DB Error");
    res.redirect("/user");
  });
});

app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;

  let q = "SELECT * FROM user WHERE id = ?";

  connection.query(q, [id], (err, result) => {
    if (err) return res.send("DB Error");
    res.render("delete.ejs", { user: result[0] });
  });
});

app.delete("/user/:id", (req, res) => {
  let { id } = req.params;
  let { password: formPass } = req.body;

  let q = "SELECT * FROM user WHERE id = ?";

  connection.query(q, [id], (err, result) => {
    if (err) return res.send("DB Error");

    let user = result[0];

    if (formPass !== user.password) {
      return res.send("Wrong password");
    }

    let q2 = "DELETE FROM user WHERE id = ?";

    connection.query(q2, [id], (err) => {
      if (err) return res.send("DB Error");
      res.redirect("/user");
    });
  });
});




app.listen("8080", ()=>{
console.log("Server is listening to 8080")
})


 