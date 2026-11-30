import { jsonHttpClient } from "./json-http-client.mjs";

export const nagerDateApiClient = {
  baseUrl: "https://date.nager.at/api/v3",

  // NextPublicHolidays на неизвестную страну отвечает 500, а CountryInfo — честным 404,
  // поэтому сначала проверяем страну здесь.
  async getCountry(countryCode) {
    const response = await jsonHttpClient.get(`${this.baseUrl}/CountryInfo/${encodeURIComponent(countryCode)}`);

    if (response.ok && response.data?.countryCode) {
      return { ok: true, country: { code: response.data.countryCode, name: response.data.commonName } };
    }
    if (response.status === 404) {
      return { ok: false, reason: "not-found" };
    }

    console.error("Nager.Date (CountryInfo) вернул ошибку:", response.status, response.data);
    return { ok: false, reason: "unavailable" };
  },

  async getNextPublicHolidays(countryCode) {
    const response = await jsonHttpClient.get(`${this.baseUrl}/NextPublicHolidays/${encodeURIComponent(countryCode)}`);

    if (response.ok && Array.isArray(response.data)) {
      const holidays = response.data.map((holiday) => ({
        date: holiday.date,
        localName: holiday.localName,
        name: holiday.name,
      }));
      return { ok: true, holidays };
    }

    console.error("Nager.Date (NextPublicHolidays) вернул ошибку:", response.status, response.data);
    return { ok: false, reason: "unavailable" };
  },
};
