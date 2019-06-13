import React, { Component } from 'react';
import '../styles/App.css';
import Section from './Section';
import AppBar from './AppBar';
import TopPadding from './TopPadding';
import TeamGrid from './TeamGrid';
import HeaderCarousel2 from './HeaderCarousel.2';
import ServiceGrid from './ServiceGrid.';


class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
    }
  }

  render() {
    return (
      <div>
        <AppBar active="0" />
        <Section id="main" bgimage="./images/berg.jpg" style={{ textAlign: 'center' }} >
          <HeaderCarousel2 />
        </Section>
        <Section id="team" bgcolor="#454143">
          <TopPadding padding="90">
            <TeamGrid />
          </TopPadding>
        </Section>
        <Section id="service" bgcolor="#554455">
          <TopPadding padding="90">
            <ServiceGrid />
          </TopPadding>
        </Section>
        <Section id="map" bgcolor="#A9BCD0">
          <TopPadding padding="100">
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <h2>Am Rathausplatz 4, 6850 Dornbirn</h2>
              <iframe title="map" style={{paddingTop:'20px'}} width="100%" height="500" id="gmap_canvas" src="https://maps.google.com/maps?q=htl%20dornbirn&t=k&z=17&ie=UTF8&iwloc=&output=embed" frameborder="0" scrolling="no" marginheight="0" marginwidth="0"></iframe>
            </div>
          </TopPadding>
        </Section >


        <Section id="contact" bgcolor="#373F51" padding="90">
          <div className="container heading">
            <div style={{ textAlign: 'center', color: 'white', fontSize:'1.5em' }}>
              <ul style={{ listStyleType: 'none' }}>
                <li>Terminvereinbarung: 05572-200645</li>
                <li>Am Rathausplatz 4, 6850 Dornbirn</li>

                <li style={{paddingTop:'20px'}}>Ordinationszeiten:</li>
                <li>FR 08.00 – 14.00 sowie nach Vereinbarung</li>
              </ul>




            </div>
          </div>
        </Section>

      </div >
    );
  }
}

export default App;
