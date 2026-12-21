# Security policy

Please report suspected vulnerabilities privately through GitHub Security Advisories for this repository instead of opening a public issue.

Include:

- the proofkit version or commit
- the consuming framework and macOS version
- a minimal reproduction or proof of concept
- whether the issue involves untrusted image/video input, command execution, filesystem access, window capture, or leakage of sensitive screen content

proofkit composes local images and invokes local tools such as `ffmpeg` and `sips`. Reports involving untrusted media parsing, path handling, process invocation, or accidental capture of content outside the intended app window are especially important.

There is no formal support window yet; fixes are made on a best-effort basis while the package is pre-1.0.
