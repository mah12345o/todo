# Daily Notebook

Write down what you will learn today, tick it when you finish, and see what you learned each day.

Built with Next.js (App Router), React, TypeScript and Tailwind CSS.

## Run it

You need Node.js 22.24 or newer and a MongoDB database (MongoDB Atlas has a free one).

Create a file named `.env.local` in this folder with your MongoDB URL:

```bash
MONGO_URI="mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net"
```

Then, in the VS Code terminal:

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things are

| Path | What it is |
| --- | --- |
| `app/page.tsx` | Today: the day's topics |
| `app/what-i-did/page.tsx` | What I did: finished topics, day by day |
| `app/technologies/page.tsx` | All technologies |
| `app/technologies/[id]/page.tsx` | One technology, with its three columns |
| `components/` | The pieces the pages are made of |
| `lib/notebook.tsx` | All the data the pages use |
| `lib/actions.ts` | Reads and saves the data in MongoDB |
| `lib/mongodb.ts` | The MongoDB connection |
| `app/api/preview/route.ts` | Gets the title and picture of a saved link |
| `app/api/phone/` | What the phone app (`daily-notebook-mobile`) reads and saves through |
| `lib/phone.ts` | Checks the phone app's code and data |
| `app/globals.css` | Colours and font |

## Good to know

- **Saving:** everything is saved in MongoDB, in the `daily-notebook` database, in the `topics` and `technologies` collections.
- **Phone app:** it works only with the code in `PHONE_CODE` in `.env.local`. Without a `PHONE_CODE`, no phone can connect.
- **No login:** anyone who can open the app can read and change the data. Add a login before you put it online.
