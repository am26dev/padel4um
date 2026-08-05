export type RentalItem = {
  reference: string;
  name: string;
  price: number;
  category: string;
  desc: string;
  img: string;
};

export type ServicesResponse = {
  ok: boolean;
  count: number;
  services: RentalItem[];
};
