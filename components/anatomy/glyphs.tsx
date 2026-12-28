import type { ItemId } from './model';

/** Each item's glyph in a 16 by 16 box, drawn after the ones on the mock desktop's menu bar. */
export function Glyph({ id }: { id: ItemId | 'monitor' }) {
  switch (id) {
    case 'shottr':
      return (
        <path
          fillRule="evenodd"
          d="M4.4 1h7.2A3.4 3.4 0 0 1 15 4.4v7.2a3.4 3.4 0 0 1-3.4 3.4H4.4A3.4 3.4 0 0 1 1 11.6V4.4A3.4 3.4 0 0 1 4.4 1ZM11 6C10.800 4.300 9.600 3.600 8 3.600C6.200 3.600 5 4.500 5 6C5 7.500 6.200 8 7.800 8.400C9.100 8.700 9.500 9 9.500 9.800C9.500 10.600 8.900 11 8 11C7 11 6.400 10.500 6.300 9.700H4.700C4.800 11.500 6.100 12.500 8 12.500C9.900 12.500 11.200 11.500 11.200 9.800C11.200 8.100 10 7.500 8.300 7.100C7.100 6.800 6.700 6.500 6.700 5.900C6.700 5.300 7.200 5 8 5C8.800 5 9.300 5.300 9.400 6Z"
        />
      );
    case 'flux':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="8" cy="8" r="6.4" />
          <path d="M2 8.300C5 5.200 7.600 5.800 9.600 7.500S12.700 10.300 13.800 10.400" />
        </g>
      );
    case 'monitor':
    case 'load':
      return (
        <path d="M1.500 9.500h2.400V14H1.500zM5.100 6h2.400v8H5.100zM8.700 8h2.400v6H8.700zM12.300 2.500h2.400V14h-2.400z" />
      );
    case 'memory':
      return (
        <>
          <path
            d="M3 12.600A6.600 6.600 0 1 1 13 12.600"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M7.100 9.200 11 4.800 8.900 10.200A1.100 1.100 0 1 1 7.100 9.200Z" />
        </>
      );
    case 'droppy':
      return (
        <path
          fillRule="evenodd"
          d="M11.400.6C11 3.600 14 5.700 14 9.700a6 5.700 0 0 1-12 0C2 5 7.500 5 11.400.6ZM6 8.300c-.9 0-1.400.9-1.400 2s.5 2 1.400 2 1.400-.9 1.400-2-.5-2-1.400-2Zm4 0c-.9 0-1.400.9-1.400 2s.5 2 1.400 2 1.400-.9 1.400-2-.5-2-1.400-2Z"
        />
      );
    case 'thaw':
      return <circle cx="8" cy="8" r="3.800" />;
    case 'wifi':
      return (
        <g fill="none" stroke="currentColor" strokeWidth="1.900">
          <path d="M1 6.300a10 10 0 0 1 14 0M3.900 9.300a5.900 5.900 0 0 1 8.200 0" />
          <path d="M8 13.900 5.900 11.700a3 3 0 0 1 4.200 0Z" fill="currentColor" stroke="none" />
        </g>
      );
    case 'control':
      return (
        <path
          fillRule="evenodd"
          d="M4.300 1.500h7.400a2.900 2.900 0 0 1 0 5.800H4.300a2.900 2.900 0 0 1 0-5.800Zm0 1.200a1.700 1.700 0 0 0 0 3.400h7.400a1.700 1.700 0 0 0 0-3.400Zm.2.500a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400ZM4.300 8.700h7.400a2.900 2.900 0 0 1 0 5.800H4.300a2.900 2.900 0 0 1 0-5.800Zm7.200 1.300a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200Z"
        />
      );
    case 'clock':
      return (
        <text x="8" y="11.200" fontSize="8.800" fontWeight="500" textAnchor="middle">
          9:41
        </text>
      );
  }
}
