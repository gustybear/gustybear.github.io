import { simulate } from "./physics.mjs";
self.onmessage = ({ data }) => {
  try {
    self.postMessage({ id: data.id, result: simulate(data.params) });
  } catch (error) {
    self.postMessage({ id: data.id, error: error.message });
  }
};
