const fs = require("fs/promises");

(async () => {
  // files handlers
  const createFile = async (path, content = "") => {
    try {
      await fs.writeFile(path, content, { flag: "wx" });
      console.log("New file is successfully created!");
    } catch (error) {
      if (error.code === "EEXIST") {
        console.log(`The file at ${path} already exists!`);
      } else {
        console.log(error);
      }
    }
  };
  const deleteFile = async (path) => {
    try {
      await fs.unlink(path);
      console.log("The file is successfully deleted!");
    } catch (error) {
      if (error.code === "ENOENT") {
        console.log(`The file at the path ${path} does not exist!`);
      } else {
        console.log(error);
      }
    }
  };
  const renameFile = async (oldPath, newPath) => {
    try {
      await fs.rename(oldPath, newPath);
      console.log("The file is successfully renamed!");
    } catch (error) {
      if (error.code === "ENOENT") {
        console.log(`No such file or directory ${oldPath}!`);
      } else {
        console.log(error);
      }
    }
  };

  let addedContent;
  const addToFile = async (path, content) => {
    if (addedContent === content) return;
    try {
      await fs.appendFile(path, content + "\n");
      addedContent = content;
      console.log("The content is successfully appended!");
    } catch (error) {
      if (error.code === "ENOENT") {
        console.log(`No such file or directory ${path}!`);
      } else {
        console.log(error);
      }
    }
  };

  // commands
  const CREATE_FILE = "create a file";
  const DELETE_FILE = "delete the file";
  const RENAME_FILE = "rename the file";
  const ADD_TO_FILE = "add to the file";

  const commandFileHandler = await fs.open("./command.txt", "r");
  const watcher = fs.watch("./command.txt");

  commandFileHandler.on("change", async () => {
    const size = await commandFileHandler.stat().then((stats) => stats.size);
    const buffer = Buffer.alloc(size);
    const offset = 0;
    const length = buffer.byteLength;
    const position = 0;

    await commandFileHandler.read(buffer, offset, length, position);
    const command = buffer.toString("utf-8");

    // create file
    // create a file <path>
    if (command.includes(CREATE_FILE)) {
      const filePath = command.substring(CREATE_FILE.length + 1);
      createFile(filePath.trim());
    }

    // delete file
    // delete the file <path>
    if (command.includes(DELETE_FILE)) {
      const filePath = command.substring(DELETE_FILE.length + 1);
      deleteFile(filePath.trim());
    }

    // rename file
    // rename the file <path> to <path>
    if (command.includes(RENAME_FILE)) {
      const idx = command.indexOf(" to ");
      const oldPath = command.substring(RENAME_FILE.length + 1, idx).trim();
      const newPath = command.substring(idx + 4).trim();
      renameFile(oldPath, newPath);
    }

    // add to file:
    // add to the file <path> this content: <content>

    if (command.includes(ADD_TO_FILE)) {
      const idx = command.indexOf(" this content: ");
      const path = command.substring(ADD_TO_FILE.length + 1, idx).trim();
      const content = command.substring(idx + 15).trim();
      addToFile(path, content);
    }
  });

  for await (const event of watcher) {
    if (event.eventType === "change") {
      commandFileHandler.emit("change");
    }
  }
})();
