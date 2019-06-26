import React, { Component } from 'react';
import WOW from 'wowjs';
import styles from './ServiceCard.module.css';
import cx from 'classnames';

export default class ServiceCard extends Component {
    componentDidMount() {
        const wow = new WOW.WOW();
        //wow.init();
    }

    render() {
        let image = "url('" + this.props.image + "')";
        return (
            <div className={cx(styles.cardContainer, "wow", "zoomIn")} style={{ backgroundImage: image }}>
                <div className={styles.textdiv} >
                    <h2>{this.props.name}</h2>
                </div>
                <div className={styles.overlay}>
                    {this.props.description}
                </div>
            </div>
        )
    }
}


