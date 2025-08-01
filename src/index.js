import app from "./app.js";

import {connectDB} from "./config/database.js";

const runServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server is listening on PORT ${PORT}`);
  });
};

runServer();
