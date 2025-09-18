CREATE TABLE industry_code (
                                 name	VARCHAR(50)	NOT NULL,
                                 code	INTEGER	NULL
);

CREATE TABLE job_code (
                            name	VARCHAR(50)	NOT NULL,
                            code	INTEGER	NULL
);

ALTER TABLE industry_code ADD CONSTRAINT PK_INDUSTRY_CODE PRIMARY KEY (
                                                                           name
    );

ALTER TABLE job_code ADD CONSTRAINT PK_JOB_CODE PRIMARY KEY (
                                                                 name
    );

