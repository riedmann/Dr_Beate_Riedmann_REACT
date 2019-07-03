import React from 'react';
import ReactDOM from 'react-dom';
import { Route,  BrowserRouter as Router } from 'react-router-dom';
import App from './components/App';
import Impressum from './components/Impressum';

const routing = (
  <Router>
    <div>
      <Route exact  path="/" component={App} />
      <Route path="/impressum" component={Impressum} />
      
    </div>
  </Router>
)
ReactDOM.render(routing, document.getElementById('root'))