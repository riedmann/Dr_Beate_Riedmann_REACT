import React, { Component } from 'react';
import axios from 'axios';
import styles from './Info.module.css';
import constants from './constants';

export default class Section extends Component {
    constructor(props){
        super(props);
        this.state = {
            data : {}

        }
    }
    componentDidMount() {
        axios
            .get(constants.INFO_URL)
            .then(response => {

                this.setState({
                    data:response.data.data[0]
                })

            })
            .catch(error => console.log(error));
        }

    render() {
        return (<div className="container heading">
            <div className={styles.info}>
                <ul style={{ listStyleType: 'none' }}>
                    <li>{this.state.data.line1}</li>
                    <li>{this.state.data.line2}</li>

                    <li>{this.state.data.line3}</li>
                    <li>{this.state.data.line4}</li>
                    <li>{this.state.data.line5}</li>
                    <li>{this.state.data.line6}</li>
                </ul>
            </div>
        </div>
        )
    }

}
