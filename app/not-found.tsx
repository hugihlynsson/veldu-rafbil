import type { Metadata } from 'next'
import clsx from 'clsx'
import Link from 'next/link'

import Footer from '@/components/Footer'
import PageChat from '@/components/detail/PageChat'
import PageTop from '@/components/detail/PageTop'
import { pageColumn } from '@/components/pageColumn'

export const metadata: Metadata = { title: 'Síðan fannst ekki – Veldu Rafbíl' }

export default function NotFound() {
  return (
    <>
      <main className="max-w-page mx-auto pb-14 md:pb-24">
        <header className={clsx(pageColumn, 'pt-4 pb-6 xs:pt-6')}>
          <PageTop />
        </header>
        <div className={pageColumn}>
          <h1 className="m-0 text-display font-semibold leading-tight text-balance">
            Síðan fannst ekki
          </h1>
          <p className="mt-2 mb-0 text-base text-pretty text-stone">
            Slóðin er röng eða síðan er ekki lengur til.
          </p>
          <Link
            href="/"
            className="inline-flex mt-6 py-3 px-5 rounded-full bg-sky text-sm font-semibold text-on-sky no-underline transition duration-100 hover:bg-sky-hover active:scale-96 active:duration-75"
          >
            Skoða alla rafbíla
          </Link>
        </div>
      </main>
      <Footer />
      <PageChat />
    </>
  )
}
