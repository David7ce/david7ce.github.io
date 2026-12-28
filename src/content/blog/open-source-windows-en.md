---
slug: what-if-windows-were-open-source
translationKey: open-source-windows
title: 'What if Windows were open source?'
publishDate: '2026-12-28'
description: 'I like Linux, but Windows gives me fewer problems. Would it be the best operating system if its code were open and modular?'
tags:
  - 'Computing'
  - 'Operating System'
  - 'Software'
language: en
draft: true
---

I am going to say something odd for someone who is pro Linux: Windows has given me far fewer problems.

I used Windows for years, I have had Arch as my main system, and now I run Fedora with KDE on my laptop. I love KDE. I love Arch. And still, when I need everything to work the first time, I end up on Windows. I am missing macOS, which I have not been able to try properly, because for that you have to buy a Mac.

So I have been turning a question over for a while: **if Windows were open source and modular, would you consider it the best operating system?**

## Out-of-the-box Windows and cared-for Windows

Freshly installed, Windows seems to me the least efficient of the three: processes you did not ask for, apps you are never going to open, ads where there should be none and telemetry that nobody explains properly.

But there is another Windows, the one left after you spend time on it. You remove what you do not need, control what starts with the system, pick your own programs, and it changes completely. The first time it can take you several weeks of trying things and rolling them back. Once you know exactly what you want, it is one or two days. And if you put it in scripts, you do it once and you are done. Cared for, it is fast, stable and runs almost everything.

The problem is exactly that: **you are the one doing the caring**. A good system should not need a cleanup on day one.

Then there is File Explorer, my personal cross to bear. I open a folder full of images or run a big search and it freezes. It is not just me: Microsoft has admitted that [it was doing too much work on the UI thread](https://www.windowslatest.com/2026/11/29/loading-loading-loading-microsoft-reveals-why-windows-11s-file-explorer-kept-hanging-and-says-it-now-opens-substantially-faster/) and says it has removed about 80% of the causes. It took them years. With open code, I suspect someone would have sent a patch much sooner.

## Where each one wins

**Windows wins on compatibility.** You plug something in and it works. Manufacturers write the Windows driver first, games are released for Windows, and that company management program from 2009 that nobody dares to touch is also a Windows one.

**macOS wins on integration.** It is clean, efficient and consistent, which is why it dominates much of design and music. The price is that it only runs where Apple decides. It may be the most polished system, but I cannot install it on my PC.

**Linux wins on freedom.** It runs on an old laptop, a server or a console, and you can change it from top to bottom. In exchange, sometimes you are the one who has to fix it. I already wrote about that in [The Linux dilemma](/en/post/linux-dilemma).

The numbers for November 2026 say something similar:

| System | Desktop ([StatCounter](https://gs.statcounter.com/os-market-share/desktop/worldwide)) | Steam ([Valve](https://store.steampowered.com/hwsurvey/)) |
| --- | --- | --- |
| Windows | 76% | 93.57% |
| macOS | 16.1% | 2.25% |
| Linux | 6.12% | 4.18% |

With all the hate it gets, Windows is still king. Being the most used does not make it the best, of course. It comes preinstalled, and that weighs a lot.

## Imagine an open Windows

Now take that compatibility and add the best of Linux:

- You choose what gets installed. Only games? Everything else goes.
- You swap File Explorer for another one, and the system treats it as its own.
- Anyone can check what data is sent and where.
- A 2017 machine keeps getting support because a community maintains it.
- Windows versions appear the way distros do today: one for gaming, one for business, one minimal.

With that, I think it would be number one without question. Not because it would win in every area, but because it would be very good in all of them.

## The part that keeps me up at night

Opening the code does not fix everything, and there are two serious catches.

**The first is that the hate for Windows is not only about code.** It is about decisions: the ads, the mandatory account, AI stuffed into every corner. An open kernel with the same decisions on top would still be annoying. The difference is that someone could make a version without all that, and Microsoft would have to compete with it.

**The second is that modularity has a cost.** Windows is so compatible partly because there is only one. If tomorrow there were thirty different Windows, which one would the manufacturer write the driver for? It is a problem Linux knows all too well. We could open up Windows and destroy exactly what makes it strong.

For me, the key would be balance: a common, stable and open base, with everything else interchangeable.

## Will it ever happen?

All of it, I very much doubt. But there are curious signs. In 2025 Microsoft [open-sourced almost all of WSL](https://blogs.windows.com/windowsdeveloper/2025/05/19/the-windows-subsystem-for-linux-is-now-open-source/), the piece that lets you use Linux inside Windows, and it maintains [its own Linux distribution](https://en.wikipedia.org/wiki/Azure_Linux). The company that once called Linux a cancer now develops it.

There is also [ReactOS](https://reactos.org/), which tries to recreate a free Windows from scratch. It has been at it for decades and is still far from being able to replace it, which gives you an idea of how hard it is.

## My conclusion

Today, being realistic, Windows is what works best for me. Linux is what I like most. And it bothers me that they are not the same.

An open and modular Windows would not be perfect, but it would come very close to what I am looking for: everything works and the computer is still mine.

What about you? If Windows became open source tomorrow, would you put it first, or was the problem never the code?
