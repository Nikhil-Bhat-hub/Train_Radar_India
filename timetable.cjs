// Reproduce the local timetable without redistributing a third-party dataset in Git.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { spawnSync } = require('node:child_process')
const revision = 'b340b7048e99c18330ad333e8210d61161ac7a43'
const url = 'https://raw.githubusercontent.com/Neo2308/indianrailways-gtfs/' + revision + '/gtfs/gtfs.zip'
const digest = 'a0347d046ccc66b182f08df88dd5eb6153fd19610a58c87d14e1e6910c937be8'

async function prepare() {
  if (fs.existsSync(path.join(__dirname, 'assets', 'rail.gz'))) return
  const candidates = process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python']
  const interpreter = candidates.find(cmd => spawnSync(cmd, ['-c', 'import sys; sys.exit(sys.version_info < (3,10))']).status === 0)
  if (!interpreter) throw new Error('Install Python 3.10 or later to prepare the timetable.')
  console.log('Downloading the August 2026 GTFS snapshot from Neo2308/indianrailways-gtfs')
  const response = await fetch(url, { signal: AbortSignal.timeout(90000) })
  if (!response.ok) throw new Error('Timetable download failed with HTTP ' + response.status)
  const zip = Buffer.from(await response.arrayBuffer())
  if (createHash('sha256').update(zip).digest('hex') !== digest) throw new Error('Unexpected GTFS file digest')
  const result = spawnSync(interpreter, ['prepare.py', '-'], {
    cwd: __dirname, input: zip, stdio: ['pipe','inherit','inherit']
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error('Timetable import failed')
}
prepare().catch(err => { console.error(err.message); process.exitCode = 1 })
