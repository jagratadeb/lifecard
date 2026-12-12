import {useAuth} from "../hooks/useAuth.jsx";

function App(){
  const {user, loading} = useAuth();

  if(loading){
    return <h2>Loading...</h2>
  }

  return (
    <div>
      {user? <h2>Signed In</h2> : <h2>Signed Out</h2>}
    </div>
  );
}

export default App;