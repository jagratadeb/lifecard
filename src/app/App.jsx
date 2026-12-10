import {auth, db} from "../firebase/firebaseClient";

function App(){
  console.log(auth.app.options.projectId);
  
  return (
    <div>
      <h1>LifeCard</h1>
    </div>
  );
}

export default App;