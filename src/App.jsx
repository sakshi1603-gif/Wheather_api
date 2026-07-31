import { useState } from "react";
import WeatherApp from "./SkyVault";

function App() {
  const [value, setValue] = useState("");
  const [weatherObj, setWeatherObj] = useState({
    temp: "--",
    location: "--",
    date: "--",
    time: "--",
    condition: "--",
    src: null,
  });

  async function fetchWeather(location) {
    const url = `http://api.weatherapi.com/v1/current.json?key=6fc74cf82bc44773a8a171855241407&q=${location}&aqi=no`;
    // fetch -> inbuilt function to get http response from a server
    const response = await fetch(url);
    if (response.status == 400) {
      alert("location is invalid");
      return null;
    } else if (response.status == 200) {
      const json = await response.json();
      return json;
    }
  }

  const handleClick = async () => {
    // get the value of the location
    if (value != "") {
      // you need to make the request
      const data = await fetchWeather(value);
      if (data == null) {
        alert("no data found for this location");
        return;
      }
      // after getting the data -> data extract
      const temp = data.current.temp_c;
      const location = data.location.name;
      const timeData = data.location.localtime;
      const [date, time] = timeData.split(" ");
      const iconLink = data.current.condition.icon;
      const condition = data.current.condition.text;
      // update the state
      let newobj = {
        temp: temp,
        location: location,
        date: date,
        time: time,
        condition: condition,
        src: iconLink,
      };
      setWeatherObj(newobj);
    } else {
      alert("Location can't be empty");
    }
  };
  const handleInput = (e) => {
    setValue(e.target.value);
  };
  return (
    <>
      <WeatherApp />
    </>
  );
}

export default App;
