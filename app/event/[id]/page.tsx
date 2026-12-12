import Link from "next/link";
import { notFound } from "next/navigation";
import EventDate from "@/components/event-date";
import type { Event, ScheduleItem } from "@/lib/types";
import type { Result } from "@/lib/errors";
import { fetchEventById, getIdByUrl } from "@/data/events";

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = getIdByUrl(id);
  if (!eventId) {
    notFound();
  }

  const response: Result<Event> = await fetchEventById(eventId);
  if (response.success === false) {
    console.warn(response.error.context);
    notFound();
  }
  const event = response.result;

  return (
    <div className="flex flex-col items-start gap-4 text-fluid-lg  mbs-12 mx-4 md:mx-12">
      <header>
        <h1 className="font-display text-fluid-2xl">{event.title}</h1>
        <p className="max-inline-[70ch] font-semibold">{event.description}</p>
      </header>
      <div className="text-fluid-xl">
        {event.schedule.length > 3 ? (
          <SummarisedSchedule schedule={event.schedule} />
        ) : (
          <FullSchedule schedule={event.schedule} />
        )}
      </div>
      <section aria-labelledby="venue">
        <h2 id="venue" className="text-fluid-xl">
          Venue
        </h2>
        <p>{event.venueName}</p>
        <address>
          <p>{event.address}</p>
          <p>
            {event.zipCode} {event.city}
          </p>
        </address>
        <p>Closest station: {event.closestStation}</p>
      </section>
      <Link
        href={event.externalWebsiteUrl}
        prefetch={false}
        target="_blank"
        className="break-all"
      >
        {event.externalWebsiteUrl}
      </Link>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = getIdByUrl(id);
  if (!eventId) {
    return null;
  }

  const response: Result<Event> = await fetchEventById(eventId);
  if (response.success === false) {
    return null;
  }
  const event = response.result;
  return { title: event.title };
}

function FullSchedule({ schedule }: { schedule: ScheduleItem[] }) {
  return (
    <div>
      {schedule
        .filter((date) => date.startTime > new Date())
        .map((scheduleItem, index) => (
          <div key={index} className="text-fluid-xl">
            <EventDate date={scheduleItem.startTime} />
            &mdash;
            <EventDate
              date={scheduleItem.endTime}
              format={Intl.DateTimeFormat("en-UK", {
                hour: "numeric",
                minute: "numeric",
              })}
            />
          </div>
        ))}
    </div>
  );
}

function SummarisedSchedule({ schedule }: { schedule: ScheduleItem[] }) {
  const summary = summariseSchedule(schedule);
  return (
    <div>
      {summary.map((range: Date[], index) => {
        const [start, end] = range;
        return (
          <div key={index}>
            <EventDate date={start} />
            <p>every day until</p>
            <EventDate date={end} />
          </div>
        );
      })}
    </div>
  );
}

function summariseSchedule(schedule: ScheduleItem[]): Date[][] {
  const summary: Date[][] = [];
  let arr: Date[] = [];
  for (let item of schedule) {
    if (arr.length === 0) {
      arr.push(item.startTime);
      console.log(`${item.startTime} => [${arr}]`);
    } else if (
      arr.at(-1)?.getTime() === oneDayBefore(item.startTime).getTime()
    ) {
      arr[1] = item.startTime;
      console.log(`${item.startTime} => [${arr}]`);
    } else {
      summary.push([...arr]);
      console.log(`push ${arr} to summary`);
      arr = [];
    }
  }
  arr && summary.push(arr);
  console.log(summary);
  return summary;
}

function oneDayBefore(date: Date): Date {
  const d = new Date(date);
  d.setDate(date.getDate() - 1);
  return d;
}
