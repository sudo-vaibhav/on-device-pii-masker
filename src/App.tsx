import "./App.css";
import { VaatunDevtools } from "./components/dev-tools";

function App() {

  return (
    <>
    <main>
      {/* add human names and details in this card */}
      <section className="card">
        <div>
          <p>Name: Vijay Das</p>
          <p>Phone Number: 9874512321</p>
          <p>Social Security Number: 901232589</p>
        </div>
      </section>
      {/* Add company names and details in this card*/}
      <section className="card">
        <div>
          <p>
          Company Name: BSNL India Ltd 
          </p>
          <p>Address: Bharat Petroleum Road, Mumbai</p>
          <p>PAN Card: CFOP1224N</p>
        </div>
      </section>
    </main>
    <VaatunDevtools/>
    </>
  );
}

export default App;
