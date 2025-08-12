export const STATIONS = [
  { name: 'Orpington', id: 'ORP' },
  { name: 'St Mary Cray', id: 'SMC' },
  { name: 'Chelsfield', id: 'CLD' },
];

export const HOME_ADDRESS = 'Orpington';
export const WORK_ADDRESS = 'Central London';
export const DRIVE_TIME_MIN = 10;

// Function to generate mock Google Maps Distance Matrix API response
export const getMockMapsData = (stationName: string): object => {
  let durationValue: number;
  let distanceText: string;
  let distanceValue: number;

  switch (stationName) {
    case 'Orpington':
      durationValue = 2400; // 40 mins
      distanceText = '15.5 mi';
      distanceValue = 24944;
      break;
    case 'St Mary Cray':
      durationValue = 2100; // 35 mins
      distanceText = '14.8 mi';
      distanceValue = 23818;
      break;
    case 'Chelsfield':
      durationValue = 2700; // 45 mins
      distanceText = '16.2 mi';
      distanceValue = 26071;
      break;
    default:
      durationValue = 3000; // 50 mins
      distanceText = '17.0 mi';
      distanceValue = 27358;
  }

  return {
    destination_addresses: [`${WORK_ADDRESS}, UK`],
    origin_addresses: [`${stationName} Station, Orpington, UK`],
    rows: [
      {
        elements: [
          {
            distance: { text: distanceText, value: distanceValue },
            duration: { text: `${Math.round(durationValue / 60)} mins`, value: durationValue },
            status: 'OK',
            fare: {
              currency: 'GBP',
              value: Math.round(durationValue / 60 / 5), // Mock fare
              text: `£${(Math.round(durationValue / 60 / 5)).toFixed(2)}`
            },
            mode: 'transit'
          },
        ],
      },
    ],
    status: 'OK',
  };
};
