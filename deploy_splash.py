#!/usr/bin/env python3
"""Deploy the filippdesign.com splash site (splash/) to the NAS.

Usage (from this repo folder, on the PC that has C:/Users/filip/.nas_password):
    python deploy_splash.py            # shows where the live site is and what it will copy, then asks
    python deploy_splash.py --yes      # same, without asking

It finds the folder the live site is served from by looking for the current splash index.html (by its text)
under /Volume1, and inside running containers if it is not on a mounted folder. Before copying it saves
index.html as index.html.bak-<date>. Copies: index.html, the project pages (voice-satellite.html, mushio.html), img/ and files/ (all files under splash/).
"""
import os, sys, time, shlex, paramiko

HOST, PORT, USER = "192.168.68.102", 9222, "Gonzik"
PW_FILE = "C:/Users/filip/.nas_password"
MARK = "Personal projects in hardware and software engineering"
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "splash")
PATH = "export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/Volume1/@apps/DockerEngine/dockerd/bin && "

c = paramiko.SSHClient(); c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
c.connect(HOST, port=PORT, username=USER, password=open(PW_FILE).read().strip())

def run(cmd, data=None):
    i, o, e = c.exec_command(PATH + cmd)
    if data is not None: i.write(data); i.channel.shutdown_write()
    out = o.read().decode(errors="replace"); err = e.read().decode(errors="replace")
    return o.channel.recv_exit_status(), out, err

files = []
for root, _, names in os.walk(SRC):
    for n in names:
        p = os.path.join(root, n); files.append((p, os.path.relpath(p, SRC).replace(os.sep, "/")))

# 1. on the host: folders holding the live index.html
_, out, _ = run("find /Volume1 -maxdepth 7 -name index.html -size -64k -not -path '*/@*' -not -path '*/.git/*' "
                "-exec grep -l %s {} + 2>/dev/null" % shlex.quote(MARK))
host_dirs = sorted({os.path.dirname(l) for l in out.split() if l})
# which of those are mounted into a running container (= served)
_, mounts, _ = run("for i in $(docker ps -q); do docker inspect -f '{{.Name}}|{{range .Mounts}}{{.Source}}>{{.Destination}};{{end}}' $i; done")
served = []
for line in mounts.splitlines():
    name, _, ms = line.partition("|")
    for m in ms.split(";"):
        if ">" not in m: continue
        s, d = m.split(">", 1)
        for h in host_dirs:
            if h == s or h.startswith(s.rstrip("/") + "/"): served.append(("host", h, name.strip("/"), d))
targets = [("host", h) for h in sorted({t[1] for t in served})]
# 2. not on a mount: look inside the containers
if not targets:
    for line in mounts.splitlines():
        name = line.split("|")[0].strip("/")
        rc, out, _ = run("docker exec %s sh -c %s" % (name, shlex.quote("grep -rl '%s' /usr/share/nginx /var/www /srv /app /data 2>/dev/null | grep index.html" % MARK)))
        for l in out.split():
            targets.append(("container:" + name, os.path.dirname(l)))

print("Live splash index.html found in:", host_dirs or "(no host folder)")
for t in served: print("  served by container %s (%s -> %s)" % (t[2], t[1], t[3]))
if not targets:
    print("Could not find where the site is served from. Nothing copied."); sys.exit(1)
print("Will copy %d files to:" % len(files))
for kind, d in targets: print("  %s %s" % (kind, d))
if targets and any(k.startswith("container") for k, _ in targets):
    print("  NOTE: the site is inside a container, not on a mounted folder: the copy is lost if that container is recreated.")
if "--yes" not in sys.argv and input("Go ahead? [y/N] ").strip().lower() != "y":
    print("Cancelled."); sys.exit(0)

stamp = time.strftime("%Y%m%d-%H%M%S")
for kind, d in targets:
    if kind == "host":
        run("cp %s %s" % (shlex.quote(d + "/index.html"), shlex.quote(d + "/index.html.bak-" + stamp)))
        for p, rel in files:
            dst = d + "/" + rel
            run("mkdir -p %s" % shlex.quote(os.path.dirname(dst)))
            rc, _, err = run("cat > %s" % shlex.quote(dst), open(p, "rb").read())
            print(("  ok  " if rc == 0 else "  FAIL ") + dst + ("" if rc == 0 else " " + err.strip()))
    else:
        name = kind.split(":", 1)[1]; tmp = "/tmp/splash-" + stamp
        run("docker exec %s cp %s %s" % (name, shlex.quote(d + "/index.html"), shlex.quote(d + "/index.html.bak-" + stamp)))
        for p, rel in files:
            run("mkdir -p %s" % shlex.quote(os.path.dirname(tmp + "/" + rel)))
            run("cat > %s" % shlex.quote(tmp + "/" + rel), open(p, "rb").read())
        rc, _, err = run("docker cp %s/. %s:%s" % (tmp, name, shlex.quote(d)))
        print(("  ok  " if rc == 0 else "  FAIL ") + "%s:%s %s" % (name, d, err.strip()))
        run("rm -rf %s" % shlex.quote(tmp))
print("Done. Check https://filippdesign.com/ , https://filippdesign.com/voice-satellite.html and https://filippdesign.com/mushio.html")
c.close()
