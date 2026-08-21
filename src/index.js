import React from "react";
import ReactDOM from "react-dom";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";

import App from "./components/App";
import Admin from "./admin/Admin";
import Impressum from "./components/Impressum";

ReactDOM.render(
  <Router>
    <Switch>
      <Route exact path="/" component={App} />
      <Route path="/admin" component={Admin} />
      <Route path="/impressum" component={Impressum} />
    </Switch>
  </Router>,
  document.getElementById("root"),
);
