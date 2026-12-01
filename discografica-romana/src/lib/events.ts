export type EventRow = {
  id: string | number;
  title: string;
  start_at: string;
  location: string | null;
  image_url: string | null;
};

export type EventListItem = EventRow & { is_past: boolean };
