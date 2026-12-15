function OnetCredit() {
  return (
    <div className="my-5 border border-primary-subtle p-3 w-100 rounded fs-7 md-fs-6">
      <p style={{ textAlign: "center" }}>
        <a href="https://www.onetcenter.org/tools.html">
          <img
            src="https://www.onetcenter.org/image/link/onet-in-it.svg"
            style={{ width: "130px", height: "60px", border: "none" }}
            alt="O*NET in-it"
          />
        </a>
      </p>
      <p>
        The Assessment Page about Personal Interests includes information from
        the{" "}
        <a href="https://www.onetcenter.org/tools.html">
          O*NET Career Exploration Tools
        </a>{" "}
        by the U.S. Department of Labor, Employment and Training Administration
        (USDOL/ETA). Used under the{" "}
        <a href="https://creativecommons.org/licenses/by-nd/4.0/">
          CC BY-ND 4.0
        </a>{" "}
        license. O*NET&reg; is a trademark of USDOL/ETA.
      </p>
    </div>
  );
}

export default OnetCredit;
