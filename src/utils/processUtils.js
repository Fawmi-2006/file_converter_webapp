const { execFile } = require('child_process');

function execFileAsync(command, args = [], timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { timeout: timeoutMs }, (error, stdout, stderr) => {
      if (error) {
        error.stderr = stderr;
        error.stdout = stdout;
        return reject(error);
      }
      resolve({ stdout, stderr });
    });
  });
}

module.exports = {
  execFileAsync
};
