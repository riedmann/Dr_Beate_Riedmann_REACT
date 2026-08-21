import React, { Component } from "react";

import styles from "./TeamCard.module.css";
import cx from "classnames";
import constants from "./constants";

export default class TeamCarde extends Component {
  constructor(props) {
    super(props);
    this.bg = {
      backgroundImage: `url(${constants.BASE_URL}assets/${this.props.image})`,
    };
  }

  componentDidMount() {
    //const wow = new WOW.WOW();
    //wow.init();
  }

  render() {
    return (
      <div className={cx(styles.guideCardContainer, "wow", "zoomIn", "shadow")}>
        <div style={this.bg} className={styles.imageBackground}></div>
        <img src="https://frauenzimmer.coolify.riedmann.rocks/assets/bb5f3c23-5516-4574-a8c1-618e1388a037" />
        <div className={styles.textdiv}>
          <h2>{this.props.name}</h2>
          <p className={styles.text}>{this.props.description}</p>
        </div>
      </div>
    );
  }
}
