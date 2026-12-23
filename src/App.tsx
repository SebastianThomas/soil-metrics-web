import './App.css'
import MapComponent from './map/MapComponent.tsx'
import Diagram from './metrics/Diagram.tsx'
// import AccumulatedData from './AccumulatedData.tsx'

import { useState, useEffect } from 'react'

type ClickInfo = { lng: number; lat: number; firstLayer: any; }


function App() {
  const [clickInfo, setClickInfo] = useState<ClickInfo | null>(null);
  const [chartData, setChartData] = useState<Map<string, {time: Date, data: any}>>(new Map());
  const [isLoading, setLoading] = useState(false);

  useEffect(() => {
    if(clickInfo) {
      console.log('loading');
      setLoading(true);
      let nwMap = new Map();
      fetch(`${import.meta.env.VITE_API_URL}/v1/point-data?x=${clickInfo?.lng}&y=${clickInfo?.lat}`)
      .then((res) => res.json())
      .then((json) => {
        console.log("json:", json);
        for (let elem of json) {
          let prod: string = elem['product'];
          let time = elem['time'];
          // Some products send [value]; recharts 3 reads an array as a range and draws nothing.
          const data = Array.isArray(elem['data']) ? elem['data'][0] : elem['data'];

          if(data != null) {
            if(!nwMap.has(prod)) {
              nwMap.set(prod, []);
            }
            let year = new Date(time).getFullYear(); 
            if(prod == 'LCT') {
              let cat = 0;
              if(data == 'Open Shrublands') {
                cat = 4;
              }else if (data == "Grasslands") {
                cat = 3;
              }else if(data == "Croplands") {
                cat = 2;
              }else if(data == "Urban and Built-up Lands") {
                cat = 1;
              }else{
                cat = 0;
              }
              nwMap.get(prod).push({"time": time, "data":data, "year": year, "category": cat});
            }else{
              nwMap.get(prod).push({"time": time, "data":data, "year": year});
            }

            
          }
        }
      })
      .finally(() =>{  
        setChartData(nwMap);
        setLoading(false);
      })
    }
  }, [clickInfo]);

  return (
    <>
      <h1 className="text" style={{textAlign: 'center'}}>Dashboard Soil Metrics</h1>
      <div className="column">
        <MapComponent clickInfo={clickInfo} setClickInfo = {setClickInfo}/>
      </div>
      <div className="column">
        <Diagram chartData = {chartData} isLoading = {isLoading} />
        {/* <AccumulatedData /> */}
      </div>
    </>
  )
}

export default App
