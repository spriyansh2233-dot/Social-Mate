const express = require('express');
const app = express();
const env = require('./backend/config/enviornment');
const logger = require('morgan');

const expressLayouts = require('express-ejs-layouts');
const port = process.env.PORT || 8001;
const db = require('./backend/config/mongoose');
const cookieParser = require('cookie-parser');
const session = require('express-session');

const chatServer = require('http').createServer(app);
const chatSockets = require('./backend/config/chat_sockets').chatSockets(chatServer);
chatServer.listen(5000);
console.log('Chat server is running on :: 5000');
const passport = require('passport');
const passportJwt = require('./backend/config/passport-jwt-strategy');
const passportLocal = require('./backend/config/passport-local-strategy');
const passportGoogle = require('./backend/config/passport-google-oauth2-strategy');
const flash = require('connect-flash');
const customMWare = require('./backend/config/middleware');
const path = require('path');
require('./backend/config/view-helpers')(app);

const MongoStore = require('connect-mongo');
const sassMiddleware = require('dart-sass-middleware');
if (env.name == 'development') {
  // dart-sass-middleware throws ERR_INVALID_ARG_TYPE in newer Node versions
  // app.use(
  //   sassMiddleware({
  //     src: path.join(__dirname, env.asset_path, '/scss'),
  //     dest: path.join(__dirname, env.asset_path, '/css'),
  //     debug: true,
  //     outputStyle: 'extended',
  //     prefix: '/css',
  //   })
  // );
}

app.use(express.urlencoded({extended : false}));

app.use(cookieParser());
app.use(expressLayouts);

//settig up static files
app.use(express.static(env.asset_path));
app.use('/uploads', express.static(__dirname + '/uploads'));

app.use(logger(env.morgan.mode, env.morgan.options));
app.set('layout extractStyles', true);
app.set('layout extractScripts', true);

// setting up the view engine
app.set('view engine', 'ejs');
app.set('views', './frontend/views');
app.use(
  session({
    name: 'SocialMate',
    secret: env.session_cokkie_key,
    saveUninitialized: false,
    resave: false,
    // cookie: {
    //     maxAge: (1000 * 60 * 100)
    // }
    // store: MongoStore.create({
    //   mongoUrl: env.db,
    //   autoRemove: 'disabled',
    // }),
  })
);

app.use(passport.initialize());
app.use(passport.session());

// set user in locals.user

app.use(passport.setAuthenticatedUser);

app.use(flash());
app.use(customMWare.setFlash);
//use express router
app.use('/', require('./backend/routes'));

app.listen(port, function (err) {
  if (err) {
    console.log(`error in loading the server :${port}`);
    return;
  }
  console.log(`System is up and running on port :${port}`);
});
