import React, { Component } from 'react';
import axios from 'axios';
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
            <div style={{ textAlign: 'center', color: 'white', fontSize: '1.5em' }}>
                <ul style={{ listStyleType: 'none' }}>
                    <li>{this.state.data.line1}</li>
                    <li>{this.state.data.line2}</li>

                    <li>{this.state.data.line3}</li>
                    <li>{this.state.data.line4}</li>
                </ul>




            </div>
        </div>
        )
    }

}