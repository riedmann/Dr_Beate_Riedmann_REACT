import React, { Component } from 'react';
import '../styles/App.css';
import Section from './Section';
import AppBar from './AppBar';
import TopPadding from './TopPadding';
import TeamGrid from './TeamGrid';
import HeaderCarousel2 from './HeaderCarousel.2';
import ServiceGrid from './ServiceGrid';
import Info from './Info';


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
        <Section id="main" style={{ textAlign: 'center' }} >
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
        <Section id="map" bgcolor="#807B67">
          <TopPadding padding="40">
            <div style={{ textAlign: 'center', padding: '50px' }}>
              <h1>Riedgasse 2, 6850 Dornbirn</h1>
              <iframe title="map" className="shadow" width="100%" height="500" id="gmap_canvas" src="https://maps.google.com/maps?q=riedgasse%202%20dornbirn&t=&z=17&ie=UTF8&iwloc=&output=embed" frameborder="0" scrolling="no" marginheight="0" marginwidth="0"></iframe>
            </div>
          </TopPadding>
        </Section >


        <Section id="contact" bgcolor="#373F51" padding="90">
          <Info/>
        </Section>

        <div class="footer">
          <a href="/impressum">Impressum</a>
          <div>© Dr. Beate Riedmann</div>

        </div>

      </div >
    );
  }
}

export default App;
