import axios from 'axios';
import * as cheerio from 'cheerio';
import fs from 'fs';
// import path from 'path';

const BASE_URL = 'http://watcho.com/';



export const dataexportepisodeslist = async () => {

    let list = [];
    let page = 1;
    let hasNextPage = true;

    const aph = "T";

    try {
        while (hasNextPage) {

            let totals = [];


            const dataAZ = await axios.get(`${BASE_URL}movies.php?cat=59&q=${aph}&page=${page}`);
            const $ = cheerio.load(dataAZ.data);

            $('div.content-section > a.poster').each((i, el) => {

                totals.push({
                    link: $(el).attr('href'),
                });
            });


            const pagination = [];

            $('div.pagination span.page a').each((i, el) => {
                const href = $(el).attr('href');
                const match = href.match(/page=(\d+)/);

                if (match) pagination.push(Number(match[1]));
            });

            console.log(pagination);


            hasNextPage = pagination.some(pageNumber => pageNumber > page);
            console.log(page.toString());
            page++;


            for (let index = 0; index < totals.length; index++) {
                let videoUrl = "";
                // if (index < 69
                //     // 0
                // ) {
                //     continue;
                // }

                // if (totals[index].isTVShow
                // || totals[index].dataId.includes("")
                // || totals[index].dataId == ""
                // ) {
                // continue;
                // break;
                // }

                const urll = `${BASE_URL}${totals[index].link}`;

                const aPageTest = await axios.get(
                    urll
                );

                const $$ = cheerio.load(aPageTest.data);

                const playLink = totals[index].link.replace("moviepreview", "moviesplay");
                const year = $$('.movie-infos a[href*="ryear="]').first().text().trim();
                const movieInfosText = $$('.movie-infos').text();
                const duration = movieInfosText.match(/(\d+)\s*min/i)?.[1] || "";
                // const duration = $$('div.movie-infos').text();
                const name = $$('div.movie-title').first().text().trim();
                const rating = $$('i.div-rate').first().attr("data-score");
                const description = $$('.col-md-12').find("p").text().trim();

                // const cast = [];
                // $$('.persons a.actor').each((_, el) => {
                //     const img = $$(el).find('img').attr('src');
                //     const name = $$(el).find('span').text().trim();
                //     const role = $$(el).find('label').text().trim();

                //     if (name) {
                //         cast.push({ img, name, role });
                //     }
                // });

                const genres = [];
                $$('.movie-infos a[href*="genre="]').each((_, el) => {
                    genres.push($$(el).text().trim());
                });

                const epPage = await axios.get(BASE_URL + playLink);
                const $$$ = cheerio.load(epPage.data);


                $$$('script').each((_, el) => {
                    const scriptContent = $$$(el).html();

                    if (scriptContent && scriptContent.includes('sources')) {
                        const match = scriptContent.match(/src\s*:\s*["']([^"']+)["']/);


                        if (match) {
                            videoUrl = match[1];
                        }
                    }
                });


                list.push({
                    name: name.toString(),
                    link: BASE_URL + totals[index].link,
                    year: year.toString(),
                    rating: rating,
                    duration: duration.toString(),
                    genres,
                    // cast,
                    description: description.toString(),
                    videoUrl: videoUrl.toString(),
                });
            }

        }

        const dataString = JSON.stringify(list, null, 2);

        fs.writeFile(`${aph}.json`, dataString, (err) => {
            if (err) {
                console.log(`${err}`);
                return list;
            } else {
                console.log("done all");
                return list;
            }
        });

    } catch (err) {
        console.log(err);
        return { error: err };
    }

}




