"use client";

import { CalendarClock } from "lucide-react";
import { motion } from "framer-motion";

type Booking = {
  name: string;
  type: string;
  price: string;
  status: string;
};

type RecentBookingProps = {
  bookings?: Booking[];
  onAction?: (message: string, type?: "success" | "error" | "info") => void;
};

export default function RecentBooking({
  bookings = [],
  onAction,
}: RecentBookingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.28, duration: 0.5 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-xl font-semibold text-[#292738]">
          Recent Booking
        </h3>

        <span className="text-xl leading-none text-[#2f2c3c]">...</span>
      </div>

      {bookings.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse">
            <thead>
              <tr className="bg-[#f2f3f5] text-left">
                <th className="rounded-l-md px-4 py-4 text-xs font-semibold text-[#8d8998]">
                  Package Name
                </th>
                <th className="px-4 py-4 text-xs font-semibold text-[#8d8998]">
                  Type
                </th>
                <th className="px-4 py-4 text-xs font-semibold text-[#8d8998]">
                  Price
                </th>
                <th className="rounded-r-md px-4 py-4 text-xs font-semibold text-[#8d8998]">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking, index) => (
                <tr
                  key={`${booking.name}-${index}`}
                  className="border-b border-slate-100 last:border-b-0"
                  onClick={() =>
                    onAction?.(`Opened booking ${booking.name}`, "info")
                  }
                >
                  <td className="px-4 py-4 text-sm font-medium text-[#4b4858]">
                    {booking.name}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-[#25bca7]">
                    {booking.type}
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-[#4b4858]">
                    {booking.price}
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-[#6546d9]">
                    {booking.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-md border border-dashed border-slate-200 bg-[#fbfbfd] px-4 py-8 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-md bg-[#eef9f8] text-[#25a99a]">
            <CalendarClock size={22} />
          </span>
          <h4 className="mt-4 text-sm font-semibold text-[#292738]">
            No recent bookings
          </h4>
          <p className="mt-2 max-w-sm text-sm text-[#777386]">
            Booking data will appear here after real records are available.
          </p>
        </div>
      )}
    </motion.div>
  );
}
