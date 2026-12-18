---
title: What should a small business automate first?
excerpt: Automate the task that repeats most often and follows the same steps every time. Here is a simple way to pick one, and what to leave manual.
lang: en
pillar: Automation
tags: [automation, azure, ai]
publishedUtc: 2026-12-04
updatedUtc: 2026-12-18
status: published
aiAssisted: true
---

Automate the task that repeats most often, follows the same steps each time, and causes trouble when someone forgets it. Skip anything that needs judgment on every case. A small, boring automation that runs every day beats a clever one that runs twice.

> **TL;DR**
> - Score tasks by frequency, consistency and cost of a miss.
> - Start with one task, finish it, then measure.
> - Keep a person in the loop wherever a wrong answer is expensive.

## How do I choose the first task?

List the recurring tasks in your week and score each on three questions. Write the list down. A list kept in your head always favors the task that annoyed you most this morning, not the one that costs you most over a year.

| Question | Good sign |
| --- | --- |
| How often does it happen? | Daily or per customer |
| Are the steps the same every time? | Yes, with rare exceptions |
| What does a miss cost? | A lost lead, a late invoice, an angry customer |

Give each question a score from 1 to 3, where 3 is the best fit. Then look at the miss cost first. A task that happens twice a month but loses you a client when it slips can beat a daily task nobody minds if it runs late.

```text
Task: ____________________
Frequency (1-3):                       ___
Same steps each time (1-3):            ___
Miss cost (1-3):                       ___
Can I write every step on one page?   yes / no
Do the inputs come from a system I can connect to?   yes / no
```

If you cannot write the steps on one page, the task is not ready. Document it first, then score it again. The task with the best combined score goes first. Typical candidates are confirming appointments, copying form entries into a spreadsheet or CRM, and sending a reminder when something is overdue.

## What tools do I need?

Less than you think. A workflow tool connects the systems you already use: a web form, a mailbox, a spreadsheet, an accounting package. [Power Automate](https://learn.microsoft.com/en-us/power-automate/) fits teams that already work in Microsoft 365. [n8n](https://docs.n8n.io/) suits teams that want a visual builder and the option to self-host. Pick the one that connects to the apps you already pay for, not the one with the longest feature list.

When you need custom logic or a secure place for credentials, a small [Azure Function](https://learn.microsoft.com/en-us/azure/azure-functions/functions-overview) handles it, and it only costs when it runs.

The rule I follow: keep secrets and business rules in the function, keep the plumbing in the workflow tool. That split means you can replace the workflow tool later without rewriting your pricing logic or hunting for a password pasted into a step.

## Where does AI help, and where does it not?

AI is good at messy text: sorting incoming emails, drafting a reply, pulling fields out of a document. It is a poor fit for exact arithmetic or anything where an invented answer is costly. A language model can sound certain while being wrong, so treat its output as a draft, not a fact.

Use a simple test. If a person can check the AI's answer in under a minute, the step is a reasonable candidate. If checking takes as long as doing the task by hand, the automation saves almost nothing and adds a new way to fail.

For any AI step, decide who reviews the output. A draft a person approves is a good starting point. An answer sent straight to a customer needs a much higher bar, and in most small businesses I would not build that step first.

## What is a common mistake when starting?

The most common mistake is automating a process you have never run by hand. The automation then copies the workaround nobody remembers and ignores the edge cases nobody wrote down. Run the task manually for a few cycles, write the steps, and only then connect it.

The second mistake is starting three automations in one week. When something breaks, you cannot tell which one caused it, and you stop trusting all of them. One task, one workflow, one measurement. Add the next only after the first has run quietly for a month.

## What should I not automate?

- Tasks that change shape every time, since you will spend more on exceptions than you save.
- Decisions that need relationship context, like a price for a long-time client.
- Anything you do not understand well yet. Do it by hand a few times and write down the steps first.
- Anything that moves money without a human check. A duplicate payment is hard to undo, and a broken automation repeats the mistake on schedule.

## How do I know it worked?

Pick the number before you start. Minutes per week spent on the task, the count of missed follow-ups, or the days between a customer request and a reply are enough. Write the current figure down as your baseline, then check again after a month.

If the number did not move, fix or remove the automation. Keeping an automation because it feels productive is how small businesses end up with a folder of dead workflows nobody dares to touch.

## What can go wrong?

Silent failure is the big one. An automation that stops without telling anyone is worse than a manual task, because nobody notices until a customer does. Send yourself an alert on failure, and log what ran, with a timestamp and the outcome.

Two other failures show up often. Credentials expire or get rotated, and the workflow breaks on the day you need it most, so put a yearly reminder on the calendar to review connections. Logs can also quietly collect personal data such as customer emails or phone numbers. If you handle personal data, privacy law applies to your logs too, so keep only the fields you need and delete old runs on a schedule.

## FAQ

### Do I need a developer for this?

For simple connections between common tools, often not. A workflow tool and a ready-made template can cover a lot of ground. When the automation touches customer data, payments or your own systems, a developer pays for themselves, because one bad run usually costs more than a careful build.

### How much does it cost to run?

Workflow tools and small functions are inexpensive at low volume, and many offer a free tier or usage-based pricing. Costs grow with the number of runs and the amount of data each run handles. Check the current pricing of the specific tools before you commit, because plans change.

### What if the process changes?

Keep each automation small and documented, so changing it is an hour of work, not a project. Store the steps in a short note next to the workflow. When the process changes, update the note first, then the automation.

Once the first automation runs, the same thinking applies to older systems: [modernize a legacy .NET app without a rewrite](/blog/modernize-legacy-dotnet-without-rewrite). For shipped work, see [my projects](/projects).

Have a task that eats your week? [See what I build](/services) or [describe it to me](/contact) and I will tell you whether it is worth automating.
