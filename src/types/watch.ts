export interface WatchSpecs {
  case: string;
  movement: string;
  dial: string;
  waterResistance: string;
}

export interface Watch {
  id: string;
  name: string;
  brand: string;
  price: number;
  description: string;
  imageUrl: string;
  specs: WatchSpecs;
}
